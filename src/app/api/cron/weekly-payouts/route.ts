import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { processRazorpayPayout } from "@/lib/payments";

/**
 * Weekly Auto-Payout Cron Job
 * 
 * This endpoint processes automatic weekly payouts for completed bookings.
 * It should be called once per day (or week) by a cron scheduler.
 * 
 * For Vercel: Add to vercel.json:
 * { "crons": [{ "path": "/api/cron/weekly-payouts", "schedule": "0 9 * * 1" }] }
 * 
 * Security: Use CRON_SECRET env variable to authenticate requests
 */

export async function GET(request: NextRequest) {
  // Verify cron secret for security
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const results = {
    processed: 0,
    failed: 0,
    skipped: 0,
    errors: [] as string[],
  };

  try {
    // Find completed bookings from 7+ days ago that haven't been paid out
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const eligibleBookings = await prisma.booking.findMany({
      where: {
        status: "COMPLETED",
        paymentStatus: "PAID",
        eventDate: { lte: sevenDaysAgo },
        // Check if no payout exists for this booking yet
        // We'll use a subquery approach
      },
      include: {
        artist: {
          include: { bankDetails: true },
        },
      },
    });

    // Filter out bookings that already have payouts
    const existingPayoutBookingIds = await prisma.payout.findMany({
      where: {
        bookingId: { in: eligibleBookings.map(b => b.id) },
      },
      select: { bookingId: true },
    });
    
    const paidBookingIds = new Set(existingPayoutBookingIds.map(p => p.bookingId));
    const unpaidBookings = eligibleBookings.filter(b => !paidBookingIds.has(b.id));

    console.log(`[WEEKLY PAYOUT] Found ${unpaidBookings.length} bookings eligible for payout`);

    // Group by artist to batch payouts
    const artistPayouts = new Map<string, { artist: any; totalAmount: number; bookingIds: string[] }>();

    for (const booking of unpaidBookings) {
      if (!booking.artist.bankDetails?.isVerified) {
        results.skipped++;
        results.errors.push(`Booking ${booking.id}: Artist ${booking.artist.fullName} has no verified bank details`);
        continue;
      }

      const existing = artistPayouts.get(booking.artistId);
      if (existing) {
        // Convert Decimal to Number for aggregation
        existing.totalAmount += Number(booking.artistEarning);
        existing.bookingIds.push(booking.id);
      } else {
        artistPayouts.set(booking.artistId, {
          artist: booking.artist,
          totalAmount: Number(booking.artistEarning),
          bookingIds: [booking.id],
        });
      }
    }

    // Process each artist's payout
    for (const [artistId, payoutData] of artistPayouts) {
      try {
        // Create payout record
        const payout = await prisma.payout.create({
          data: {
            artistId,
            amount: payoutData.totalAmount,
            status: "PROCESSING",
            payoutType: "WEEKLY",
            isEmergency: false,
            bookingId: payoutData.bookingIds.join(","), // Store all booking IDs
            notes: `Weekly auto-payout for ${payoutData.bookingIds.length} completed booking(s)`,
          },
        });

        // Process via Razorpay
        const payoutResult = await processRazorpayPayout(
          payoutData.totalAmount,
          {
            accountNumber: payoutData.artist.bankDetails.accountNumber,
            ifscCode: payoutData.artist.bankDetails.ifscCode,
            accountHolderName: payoutData.artist.bankDetails.accountHolderName,
          },
          payout.id,
          {
            artist_id: artistId,
            payout_type: "WEEKLY",
            booking_count: payoutData.bookingIds.length.toString(),
          }
        );

        if (payoutResult.success) {
          // Update payout as completed
          await prisma.payout.update({
            where: { id: payout.id },
            data: {
              status: "COMPLETED",
              processedAt: new Date(),
              razorpayPayoutId: payoutResult.payoutId,
              transactionId: payoutResult.utr,
            },
          });

          // Deduct from wallet (or just record, depending on your model)
          // Note: Weekly payouts go directly to bank, not from wallet
          
          results.processed++;
          console.log(`[WEEKLY PAYOUT] ✓ Processed ₹${payoutData.totalAmount} to ${payoutData.artist.fullName}`);
        } else {
          // Mark as failed/pending for retry
          await prisma.payout.update({
            where: { id: payout.id },
            data: {
              status: "PENDING",
              notes: `Auto-payout failed: ${payoutResult.error}`,
            },
          });

          results.failed++;
          results.errors.push(`Artist ${payoutData.artist.fullName}: ${payoutResult.error}`);
        }
      } catch (error: any) {
        results.failed++;
        results.errors.push(`Artist ${payoutData.artist.fullName}: ${error.message}`);
      }
    }

    return NextResponse.json({
      success: true,
      message: `Weekly payout job completed`,
      results,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("[WEEKLY PAYOUT] Error:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message,
        results 
      },
      { status: 500 }
    );
  }
}

// POST - Manual trigger with specific date range (admin only)
export async function POST(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // This could accept a date range for manual processing
  // For now, just call the GET handler logic
  return GET(request);
}
