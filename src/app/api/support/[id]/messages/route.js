import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

export async function POST(req, { params }) {
  const authUser = getUserFromRequest(req);
  if (!authUser || !["customer", "rider", "admin"].includes(authUser.role)) {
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

    const ticket = await prisma.supportTicket.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        customerId: true,
        status: true,
        order: { select: { riderId: true } },
      },
    });
    if (!ticket) {
      return NextResponse.json({ message: "Support request not found" }, { status: 404 });
    }
    const canReply =
      authUser.role === "admin" ||
      (authUser.role === "customer" && ticket.customerId === authUser.id) ||
      (authUser.role === "rider" && ticket.order?.riderId === authUser.id);
    if (!canReply) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }
    if (ticket.status === "closed") {
      return NextResponse.json(
        { message: "This support request is closed" },
        { status: 409 }
      );
    }

    const [savedMessage] = await prisma.$transaction([
      prisma.supportMessage.create({
        data: {
          ticketId: ticket.id,
          senderId: authUser.id,
          senderRole: authUser.role,
          body: message,
        },
        select: {
          id: true,
          senderId: true,
          senderRole: true,
          body: true,
          createdAt: true,
        },
      }),
      prisma.supportTicket.update({
        where: { id: ticket.id },
        data: { status: authUser.role === "admin" ? "waiting_customer" : "waiting_admin" },
      }),
    ]);

    return NextResponse.json(savedMessage, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
