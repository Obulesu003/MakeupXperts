import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { rateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import Razorpay from "razorpay";

/**
 * POST - Create Razorpay order for booking payment
 * PRODUCTION MODE: Razorpay credentials required, no mock fallback
 */
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Rate Limiting
  const ip = getClientIp(request);
  const limit = await rateLimit(ip, "create-order");

  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfter);
  }

  try {
    const body = await request.json();
    const { bookingId } = body;

    if (!bookingId) {
      return NextResponse.json({ error: "Booking ID required" }, { status: 400 });
    }

    // Verify booking exists and belongs to user
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      );
    }

    if (booking.customerId !== session.user.id) {
      return NextResponse.json(
        { error: "Unauthorized: Not your booking" },
        { status: 403 }
      );
    }

    // Check if already paid
    if (booking.paymentStatus === "PAID") {
      return NextResponse.json(
        { error: "Booking is already paid" },
        { status: 400 }
      );
    }

    // CRITICAL: Double-Booking Defense
    // Check if slot was taken by someone else while this booking was PENDING
    const conflict = await prisma.booking.findFirst({
      where: {
        artistId: booking.artistId,
        eventDate: booking.eventDate,
        status: "CONFIRMED",
        id: { not: booking.id },
      },
    });

    if (conflict) {
      return NextResponse.json(
        {
          error: "This slot has just been booked by another customer. Please select another date.",
        },
        { status: 409 }
      );
    }

    // PRODUCTION: Razorpay credentials are REQUIRED
    const RAZORPAY_KEY_ID = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
      console.error("[PAYMENT] Razorpay credentials not configured!");
      return NextResponse.json(
        { error: "Payment system not configured. Please contact support." },
        { status: 503 }
      );
    }

    // Create Razorpay order
    const razorpay = new Razorpay({
      key_id: RAZORPAY_KEY_ID,
      key_secret: RAZORPAY_KEY_SECRET,
    });

    const amountToPay = booking.amount;

    const order = await razorpay.orders.create({
      amount: Math.round(amountToPay * 100), // Amount in paise
      currency: "INR",
      receipt: bookingId,
      notes: {
        bookingId,
        customerId: session.user.id,
        artistId: booking.artistId,
      },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: RAZORPAY_KEY_ID,
    });
  } catch (error: any) {
    console.error("[PAYMENT] Order creation error:", error);
    
    // Handle Razorpay-specific errors
    if (error.statusCode) {
      return NextResponse.json(
        { error: "Payment gateway error. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create payment order" },
      { status: 500 }
    );
  }
}
