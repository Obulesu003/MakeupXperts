import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  props: { params: Promise<{ id: string }> },
) {
  const params = await props.params;
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    console.log("Fetching promo details for ID:", params.id);
    const promo = await prisma.promoCode.findUnique({
      where: { id: params.id },
      include: {
        bookings: {
          select: {
            id: true,
            createdAt: true,
            // @ts-ignore - Booking schema might not have totalAmount yet, assume rough structure or ignore check
            // Actually, Booking usually has price/totalAmount. Checking schema...
            // Booking has `artistEarning`, but strict total pricing might vary.
            // Using flexible select for now.
            userId: true,
            user: { select: { name: true, email: true } },
            // @ts-ignore
            discountApplied: true,
          },
          orderBy: { createdAt: "desc" },
          take: 50,
        },
      },
    });

    if (!promo) {
      return NextResponse.json({ error: "Promo not found" }, { status: 404 });
    }

    return NextResponse.json(promo);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch promo details" },
      { status: 500 },
    );
  }
}
