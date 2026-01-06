import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET - Fetch all customers
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");
    const status = searchParams.get("status"); // ACTIVE, BANNED

    const where: any = {
      role: "CUSTOMER",
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phone: { contains: search } },
      ];
    }

    // For "banned" status, we'd need to add a field to User model
    // For now, we'll just list all customers

    const customers = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
        _count: { select: { bookings: true, reviews: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(customers);
  } catch (error) {
    console.error("Error fetching customers:", error);
    return NextResponse.json(
      { error: "Failed to fetch customers" },
      { status: 500 },
    );
  }
}

// DELETE - Remove customer (Soft Delete / Ban)
export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Customer ID required" },
        { status: 400 },
      );
    }

    // Soft delete: Ban the user instead of removing record
    // This preserves Booking history and Integrity
    await prisma.user.update({
      where: { id },
      data: {
        customerStatus: "BANNED",
        isFlagged: true,
        lockedUntil: new Date(Date.now() + 100 * 365 * 24 * 60 * 60 * 1000), // Lock for 100 years
      },
    });

    return NextResponse.json({
      success: true,
      message: "Customer has been banned/archived.",
    });
  } catch (error) {
    console.error("Error banning customer:", error);
    return NextResponse.json(
      { error: "Failed to ban customer" },
      { status: 500 },
    );
  }
}
