import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import crypto from "crypto";
import { createNotification } from "@/lib/notifications";

/**
 * POST - Verify Razorpay payment signature and confirm booking
 * PRODUCTION MODE: Signature verification required, no mock bypass
 */
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      bookingId,
    } = body;

    // Validate required fields
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !bookingId) {
      return NextResponse.json(
        { error: "Missing payment verification data" },
        { status: 400 }
      );
    }

    // PRODUCTION: Razorpay secret is REQUIRED
    const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

    if (!RAZORPAY_KEY_SECRET) {
      console.error("[PAYMENT] RAZORPAY_KEY_SECRET not configured!");
      return NextResponse.json(
        { error: "Payment verification not configured" },
        { status: 503 }
      );
    }

    // Verify signature (REQUIRED - no bypass)
    const generatedSignature = crypto
      .createHmac("sha256", RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      console.error("[PAYMENT] Signature mismatch!", {
        expected: generatedSignature.substring(0, 10) + "...",
        received: razorpay_signature?.substring(0, 10) + "...",
      });
      return NextResponse.json(
        { error: "Invalid payment signature. Payment may be fraudulent." },
        { status: 400 }
      );
    }

    // Verify booking exists and belongs to user
    const existingBooking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!existingBooking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (existingBooking.customerId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Prevent double-processing
    if (existingBooking.paymentStatus === "PAID") {
      return NextResponse.json({
        success: true,
        message: "Payment already confirmed",
      });
    }

    // Generate Invoice Number and update booking (atomic transaction)
    const year = new Date().getFullYear();
    let invoiceNumber = null;

    await prisma.$transaction(async (tx) => {
      const counter = await tx.invoiceCounter.upsert({
        where: { year },
        update: { count: { increment: 1 } },
        create: { year, count: 1 },
      });

      // Format: MX/2026/000001
      invoiceNumber = `MX/${year}/${counter.count.toString().padStart(6, "0")}`;

      // Update booking status
      await tx.booking.update({
        where: { id: bookingId },
        data: {
          paymentStatus: "PAID",
          status: "CONFIRMED",
          razorpayPaymentId: razorpay_payment_id,
          razorpayOrderId: razorpay_order_id,
          invoiceNumber: invoiceNumber,
        },
      });
    });

    // Fetch booking with relations for notifications
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        artist: { select: { id: true, fullName: true, userId: true } },
        customer: { select: { id: true, name: true, email: true } },
      },
    });

    if (!booking) throw new Error("Booking not found after update");

    // Notify Customer
    await createNotification(
      booking.customerId,
      "BOOKING_UPDATE",
      "Payment Successful",
      `Your payment for the booking with ${booking.artist.fullName} has been confirmed. See you soon!`,
      "/customer/bookings",
      { email: true }
    );

    // Notify Artist
    await createNotification(
      booking.artist.userId,
      "BOOKING_UPDATE",
      "Payment Received",
      `Payment confirmed for your booking with ${booking.customer.name || "a customer"}. Get ready!`,
      "/dashboard/bookings",
      { email: true }
    );

    // Send Invoice Email
    try {
      const { sendInvoiceEmail } = await import("@/lib/gmailEmail");
      await sendInvoiceEmail(
        booking.customer.email,
        booking.customer.name || "Customer",
        booking.id,
        booking.serviceType,
        booking.artist.fullName,
        new Date(booking.createdAt).toLocaleDateString(),
        Number(booking.baseAmount) || Number(booking.amount) * 0.9523,
        0,
        Number(booking.gstAmount) || Number(booking.amount) * 0.0476,
        Number(booking.amount),
        "Razorpay"
      );
    } catch (emailError: any) {
      // Don't fail the payment if email fails
      console.error("[PAYMENT] Invoice email failed detailed:", {
        message: emailError.message,
        stack: emailError.stack,
        code: emailError.code
      });
    }

    return NextResponse.json({
      success: true,
      message: "Payment verified successfully",
      invoiceNumber,
    });
  } catch (error) {
    console.error("[PAYMENT] Verification error:", error);
    return NextResponse.json(
      { error: "Failed to verify payment" },
      { status: 500 }
    );
  }
}
