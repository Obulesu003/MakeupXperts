import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  props: { params: Promise<{ id: string }> },
) {
  const params = await props.params;
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const customerId = params.id;
  try {
    const body = await req.json();
    const { action, value, note } = body;
    // Actions: 'UPDATE_NOTE', 'UPDATE_STATUS', 'ADJUST_POINTS'

    if (action === "UPDATE_NOTE") {
      // @ts-ignore
      await prisma.user.update({
        where: { id: customerId },
        data: { adminNotes: value },
      });
    } else if (action === "UPDATE_STATUS") {
      // value: 'ACTIVE', 'BANNED'
      await prisma.user.update({
        where: { id: customerId },
        data: { customerStatus: value },
      });
      // If banning, maybe invalidate sessions? (TODO for auth system)
    } else if (action === "ADJUST_POINTS") {
      const points = parseInt(value);
      if (isNaN(points))
        return NextResponse.json({ error: "Invalid points" }, { status: 400 });

      const user = await prisma.user.findUnique({ where: { id: customerId } });
      if (!user)
        return NextResponse.json({ error: "User not found" }, { status: 404 });

      await prisma.$transaction([
        prisma.user.update({
          where: { id: customerId },
          data: { loyaltyPointsBalance: { increment: points } },
        }),
        prisma.loyaltyPoint.create({
          data: {
            userId: customerId,
            points: points,
            type: "ADMIN_ADJUSTMENT",
            reason: note || "Manual Adjustment by Admin",
          },
        }),
      ]);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Customer Action Error:", error);
    return NextResponse.json(
      { error: "Failed to perform action" },
      { status: 500 },
    );
  }
}
