import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import { reviewSchema } from "@/lib/validations/schemas";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Rate Limiting - specific to reviews
    const ip = getClientIp(req);
    const limit = await rateLimit(ip, "review");
    if (!limit.allowed) {
      return rateLimitResponse(limit.retryAfter);
    }

    const body = await req.json();

    // Zod Validation
    const validationResult = reviewSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "Validation Error",
          code: "VALIDATION_ERROR",
          details: validationResult.error.flatten(),
        },
        { status: 400 },
      );
    }

    const { bookingId, rating, comment } = validationResult.data;

    // Verify booking exists, belongs to user, and is completed
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { review: true },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (booking.customerId !== session.user.id) {
      return NextResponse.json(
        { error: "Unauthorized booking access" },
        { status: 403 },
      );
    }

    if (booking.status !== "COMPLETED") {
      return NextResponse.json(
        { error: "Can only review completed bookings" },
        { status: 400 },
      );
    }

    if (booking.review) {
      return NextResponse.json(
        { error: "Booking already reviewed" },
        { status: 400 },
      );
    }

    // Create review - use artistId from booking, not from client request
    const review = await prisma.review.create({
      data: {
        bookingId,
        artistId: booking.artistId, // SECURITY: Use booking's artistId, not client-provided
        customerId: session.user.id,
        rating,
        comment,
      },
    });

    return NextResponse.json(review);
  } catch (error) {
    console.error("Error creating review:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
