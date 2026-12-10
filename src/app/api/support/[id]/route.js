import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

export async function PATCH(req, { params }) {
  const authUser = getUserFromRequest(req);
  if (!authUser || authUser.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { status } = await req.json();
  if (!["open", "closed"].includes(status)) {
    return NextResponse.json({ message: "Invalid support request status" }, { status: 400 });
  }

  const ticket = await prisma.supportTicket.update({
    where: { id: params.id },
    data: { status },
    select: { id: true, status: true },
  }).catch((error) => {
    if (error.code === "P2025") return null;
    throw error;
  });

  if (!ticket) {
    return NextResponse.json({ message: "Support request not found" }, { status: 404 });
  }

  return NextResponse.json(ticket);
}
