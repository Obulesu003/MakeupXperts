import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

// PATCH /api/admin/flash-sales/[id]
export async function PATCH(
  request: NextRequest,
  props: { params: Promise<{ id: string }> },
) {
  const params = await props.params;
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    if (user?.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden - Admin access required" },
        { status: 403 },
      );
    }

    const { id } = params;
    const body = await request.json();

    const flashSale = await prisma.flashSale.update({
      where: { id },
      data: body,
    });

    return NextResponse.json({
      success: true,
      flashSale,
      message: "Flash sale updated successfully",
    });
  } catch (error) {
    console.error("Error updating flash sale:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// DELETE /api/admin/flash-sales/[id]
export async function DELETE(
  request: NextRequest,
  props: { params: Promise<{ id: string }> },
) {
  const params = await props.params;
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    if (user?.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden - Admin access required" },
        { status: 403 },
      );
    }

    const { id } = params;

    // Check if flash sale has bookings
    const flashSale = await prisma.flashSale.findUnique({
      where: { id },
      include: {
        _count: { select: { flashSaleBookings: true } },
      },
    });

    if (!flashSale) {
      return NextResponse.json(
        { error: "Flash sale not found" },
        { status: 404 },
      );
    }

    if (flashSale._count.flashSaleBookings > 0) {
      // Soft delete - just deactivate
      await prisma.flashSale.update({
        where: { id },
        data: { isActive: false },
      });

      return NextResponse.json({
        success: true,
        message: "Flash sale deactivated (has existing bookings)",
      });
    }

    // Hard delete if no bookings
    await prisma.flashSale.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Flash sale deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting flash sale:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
