import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

const ticketSelection = {
  id: true,
  subject: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  customer: { select: { id: true, name: true, email: true, phone: true } },
  order: { select: { id: true, status: true, deliveryAddress: true } },
  messages: {
    select: {
      id: true,
      senderId: true,
      senderRole: true,
      body: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  },
};

export async function GET(req) {
  const authUser = getUserFromRequest(req);
  if (!authUser || !["customer", "rider", "admin"].includes(authUser.role)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  let where = { customerId: authUser.id };
  if (authUser.role === "admin") where = {};
  if (authUser.role === "rider") {
    where = { order: { riderId: authUser.id } };
  }

  const tickets = await prisma.supportTicket.findMany({
    where,
    select: ticketSelection,
    orderBy: { updatedAt: "desc" },
    take: 100,
  });

  return NextResponse.json(tickets);
}

export async function POST(req) {
  const authUser = getUserFromRequest(req);
  if (!authUser || !["customer", "admin"].includes(authUser.role)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!message || message.length > 2000) {
      return NextResponse.json(
        { message: "Message must be between 1 and 2000 characters" },
        { status: 400 }
      );
    }

    const orderId = typeof body.orderId === "string" ? body.orderId : null;
    let customerId = authUser.id;

    if (authUser.role === "admin") {
      if (!body.customerId || !orderId) {
        return NextResponse.json(
          { message: "A customer and order are required" },
          { status: 400 }
        );
      }
      customerId = body.customerId;
    }

    if (orderId) {
      const order = await prisma.order.findFirst({
        where: { id: orderId, customerId },
        select: { id: true },
      });
      if (!order) {
        return NextResponse.json({ message: "Order not found" }, { status: 404 });
      }
    } else if (authUser.role === "admin") {
      return NextResponse.json({ message: "An order is required" }, { status: 400 });
    }

    const subject =
      typeof body.subject === "string" && body.subject.trim()
        ? body.subject.trim().slice(0, 120)
        : "Delivery support";

    const ticket = await prisma.supportTicket.create({
      data: {
        customerId,
        orderId,
        subject,
        status: authUser.role === "admin" ? "waiting_customer" : "open",
        messages: {
          create: {
            senderId: authUser.id,
            senderRole: authUser.role,
            body: message,
          },
        },
      },
      select: ticketSelection,
    });

    return NextResponse.json(ticket, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
