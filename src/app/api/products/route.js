import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const vendorId = searchParams.get("vendor");
    const sort = searchParams.get("sort");
    const requestedLimit = Number(searchParams.get("limit"));
    const take = Number.isInteger(requestedLimit) && requestedLimit > 0
      ? Math.min(requestedLimit, 100)
      : 100;

    const products = await prisma.product.findMany({
      where: {
        ...(category ? { category } : {}),
        ...(vendorId ? { vendorId } : {}),
      },
      select: {
        id: true,
        name: true,
        description: true,
        image: true,
        category: true,
        price: true,
        vendorId: true,
        createdAt: true,
        vendor: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
      take,
    });

    if (sort === "popular") {
      const recentOrders = await prisma.order.findMany({
        where: {
          status: "delivered",
          createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        },
        select: { items: true },
        orderBy: { createdAt: "desc" },
        take: 500,
      });
      const orderCounts = new Map();

      for (const order of recentOrders) {
        if (!Array.isArray(order.items)) continue;
        const productIds = new Set(
          order.items
            .map((item) => item?.product)
            .filter((id) => typeof id === "string")
        );
        for (const id of productIds) {
          orderCounts.set(id, (orderCounts.get(id) || 0) + 1);
        }
      }

      products.sort(
        (a, b) =>
          (orderCounts.get(b.id) || 0) - (orderCounts.get(a.id) || 0) ||
          b.createdAt.getTime() - a.createdAt.getTime()
      );

      return NextResponse.json(
        products.map((product) => ({
          ...product,
          popularityCount: orderCounts.get(product.id) || 0,
        }))
      );
    }

    return NextResponse.json(products);
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const authUser = getUserFromRequest(req);
    if (!authUser || !["vendor", "admin"].includes(authUser.role)) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();

    const product = await prisma.product.create({
      data: {
        name: body.name,
        description: body.description,
        image: body.image,
        category: body.category,
        price: Number(body.price),
        vendorId: authUser.id,
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
