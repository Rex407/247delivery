import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

export async function GET(req, { params }) {
  const authUser = getUserFromRequest(req);
  if (!authUser) return NextResponse.json({ message: "Not authorized" }, { status: 401 });

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      customer: { select: { id: true, name: true, phone: true } },
      rider: { select: { id: true, name: true, phone: true } },
    },
  });

  if (!order) return NextResponse.json({ message: "Order not found" }, { status: 404 });

  const isOwner = order.customerId === authUser.id || order.riderId === authUser.id;
  if (!isOwner && !["vendor", "admin"].includes(authUser.role)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json(order);
}
