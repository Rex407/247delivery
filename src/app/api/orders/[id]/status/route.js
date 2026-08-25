import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

export async function PATCH(req, { params }) {
  const authUser = getUserFromRequest(req);
  if (!authUser || !["vendor", "rider", "admin"].includes(authUser.role)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const { status, riderId } = await req.json();

    const order = await prisma.order.update({
      where: { id: params.id },
      data: {
        ...(status ? { status } : {}),
        ...(riderId ? { riderId } : {}),
      },
    });

    return NextResponse.json(order);
  } catch (error) {
    return NextResponse.json({ message: "Order not found" }, { status: 404 });
  }
}
