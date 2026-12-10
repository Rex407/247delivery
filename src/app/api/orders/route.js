import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

export async function GET(req) {
  const authUser = getUserFromRequest(req);
  if (!authUser) return NextResponse.json({ message: "Not authorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const requestedLimit = Number(searchParams.get("limit"));
  const take = Number.isInteger(requestedLimit) && requestedLimit > 0
    ? Math.min(requestedLimit, 100)
    : 100;

  // Customers see their own orders; riders see orders assigned to them plus
  // unclaimed orders that are ready for pickup; vendors/admins see everything.
  const where = { ...(status ? { status } : {}) };
  if (authUser.role === "customer") where.customerId = authUser.id;
  if (authUser.role === "rider") {
    where.OR = [{ riderId: authUser.id }, { riderId: null, status: "accepted" }];
  }

  const orders = await prisma.order.findMany({
    where,
    select: {
      id: true,
      customerId: true,
      riderId: true,
      items: true,
      totalAmount: true,
      deliveryAddress: true,
      paymentMethod: true,
      status: true,
      createdAt: true,
      customer: { select: { id: true, name: true, phone: true } },
      rider: { select: { id: true, name: true, phone: true } },
    },
    orderBy: { createdAt: "desc" },
    take,
  });

  return NextResponse.json(orders);
}

export async function POST(req) {
  const authUser = getUserFromRequest(req);
  if (!authUser || !["customer", "admin"].includes(authUser.role)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();

    const order = await prisma.order.create({
      data: {
        customerId: authUser.id,
        items: body.items,
        totalAmount: Number(body.totalAmount),
        deliveryAddress: body.deliveryAddress,
        paymentMethod: body.paymentMethod,
      },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
