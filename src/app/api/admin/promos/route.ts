import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET - Fetch all promo codes
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const promos = await prisma.promoCode.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(promos);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch promo codes" },
      { status: 500 },
    );
  }
}

// POST - Create new promo code
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      code,
      description,
      discountType,
      discountValue,
      minOrder,
      maxUses,
      validUntil,
      applicableServices,
      targetUserId,
    } = body;

    if (!code || !discountType || discountValue === undefined) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const promo = await prisma.promoCode.create({
      data: {
        code: code.toUpperCase(),
        description,
        discountType,
        discountValue,
        minOrder,
        maxUses,
        validUntil: validUntil ? new Date(validUntil) : null,
        applicableServices: applicableServices || null, // JSON string or null
        targetUserId: targetUserId || null,
      },
    });

    return NextResponse.json(promo);
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "Promo code already exists" },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: "Failed to create promo code" },
      { status: 500 },
    );
  }
}

// PATCH - Toggle active status
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id, isActive } = await req.json();

    const promo = await prisma.promoCode.update({
      where: { id },
      data: { isActive },
    });

    return NextResponse.json(promo);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update promo code" },
      { status: 500 },
    );
  }
}

// DELETE - Remove promo code
export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID required" }, { status: 400 });
    }

    await prisma.promoCode.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete promo code" },
      { status: 500 },
    );
  }
}
