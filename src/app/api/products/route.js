import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const vendorId = searchParams.get("vendor");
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
