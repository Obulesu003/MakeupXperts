import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";
import { createNotification } from "@/lib/notifications";

// Webhook Secret from environment
const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET;

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get("x-razorpay-signature");

    if (!WEBHOOK_SECRET) {
      console.error("[WEBHOOK] RAZORPAY_WEBHOOK_SECRET not configured");
      return NextResponse.json({ error: "Configuration error" }, { status: 500 });
    }

    if (!signature) {
      return NextResponse.json({ error: "Missing signature" }, { status: 400 });
    }

    // 1. Verify Signature
    const expectedSignature = crypto
      .createHmac("sha256", WEBHOOK_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== signature) {
      console.error("[WEBHOOK] Invalid signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const event = JSON.parse(body);
    const { event: eventType, payload } = event;
    const eventId = event.id;

    console.log(`[WEBHOOK] Received event: ${eventType} (${eventId})`);

    // 2. Idempotency Check
    const existingEvent = await prisma.webhookEvent.findUnique({
      where: { eventId },
    });

    if (existingEvent && existingEvent.processed) {
      console.log(`[WEBHOOK] Event ${eventId} already processed. Skipping.`);
      return NextResponse.json({ success: true, message: "Already processed" });
    }

    // Register event if not exists
    if (!existingEvent) {
      await prisma.webhookEvent.create({
        data: {
          eventId,
          eventType,
          payload: JSON.stringify(payload),
          processed: false,
        },
      });
    }

    // 3. Handle Events
    try {
      if (eventType === "payment.captured" || eventType === "order.paid") {
        await handlePaymentSuccess(payload);
      } else if (eventType === "payment.failed") {
        await handlePaymentFailure(payload);
      }

      // Mark as processed
      await prisma.webhookEvent.update({
        where: { eventId },
        data: { processed: true },
      });

      return NextResponse.json({ success: true });
    } catch (processingError: any) {
        // Log error but don't crash - update event with error
        console.error(`[WEBHOOK] Processing failed for ${eventId}:`, processingError);
        
        await prisma.webhookEvent.update({
            where: { eventId },
            data: { 
                error: processingError.message || "Unknown processing error"
                // Don't mark as processed so we can retry or investigate
            }
        });
        
        // Return 500 to signal retry to Razorpay
        return NextResponse.json({ error: "Processing failed" }, { status: 500 });
    }

  } catch (error) {
    console.error("[WEBHOOK] Fatal error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

async function handlePaymentSuccess(payload: any) {
  const payment = payload.payment.entity;
  const orderId = payment.order_id;
  const paymentId = payment.id;
  const notes = payment.notes || {};
  
  // Use bookingId from notes if available, otherwise try to find by orderId
  let bookingId = notes.bookingId;

  if (!bookingId && orderId) {
    const booking = await prisma.booking.findFirst({
        where: { razorpayOrderId: orderId }
    });
    bookingId = booking?.id;
  }

  if (!bookingId) {
    console.warn(`[WEBHOOK] No booking found for payment ${paymentId} (Order: ${orderId})`);
    return;
  }

  // Update Booking (Atomic Transaction with Idempotency)
  await prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) throw new Error(`Booking ${bookingId} not found`);

    if (booking.paymentStatus === "PAID") {
        console.log(`[WEBHOOK] Booking ${bookingId} already PAID. Skipping update.`);
        return;
    }

    // Generate Invoice if needed
    let invoiceNumber = booking.invoiceNumber;
    if (!invoiceNumber) {
        const year = new Date().getFullYear();
        const counter = await tx.invoiceCounter.upsert({
            where: { year },
            update: { count: { increment: 1 } },
            create: { year, count: 1 },
        });
        invoiceNumber = `MX/${year}/${counter.count.toString().padStart(6, "0")}`;
    }

    await tx.booking.update({
      where: { id: bookingId },
      data: {
        status: "CONFIRMED",
        paymentStatus: "PAID",
        razorpayPaymentId: paymentId,
        razorpayOrderId: orderId || booking.razorpayOrderId,
        invoiceNumber,
        version: { increment: 1 }, // Maintain concurrency version
      },
    });
    
    // Log payment if needed (optional based on schema)
  });

  // Notifications (Fire and forget, don't fail webhook)
  try {
      const booking = await prisma.booking.findUnique({
          where: { id: bookingId },
          include: { 
            customer: true,
            artist: true
          }
      });
      
      if (booking) {
          await createNotification(
            booking.customerId,
            "BOOKING_UPDATE",
            "Payment Confirmed",
            "Your booking has been confirmed via payment webhook.",
            "/customer/bookings"
          );
          
          await createNotification(
            booking.artist.userId,
            "BOOKING_UPDATE",
            "New Booking Confirmed",
            `System confirmed payment for booking with ${booking.customer.name}`,
            "/dashboard/bookings"
          );

          // Email sending would go here (imported dynamically)
      }
  } catch (notifyError) {
      console.error("[WEBHOOK] Notification failed:", notifyError);
  }
}

async function handlePaymentFailure(payload: any) {
    const payment = payload.payment.entity;
    const notes = payment.notes || {};
    const bookingId = notes.bookingId;

    if (bookingId) {
        await prisma.booking.update({
            where: { id: bookingId },
            data: { 
                // Don't change status to CANCELLED yet, maybe they retry?
                // Just log valid failure if we had a payment log
            }
        });
        console.log(`[WEBHOOK] Payment failed for booking ${bookingId}`);
    }
}
