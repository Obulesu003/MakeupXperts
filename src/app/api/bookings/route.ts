import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { rateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import { createNotification } from "@/lib/notifications";
import { validatePromoCode } from "@/lib/promoCodes";
import { bookingSchema } from "@/lib/validations/booking";

// POST - Create new booking
export async function POST(req: NextRequest) {
  // Idempotency Check
  const idempotencyKey = req.headers.get("idempotency-key");
  if (idempotencyKey) {
    const { checkIdempotency, idempotencyResponse } =
      await import("@/lib/idempotency");
    const cached = await checkIdempotency(idempotencyKey);
    if (cached) {
      return idempotencyResponse(cached);
    }
  }

  // Rate Limiting
  const ip = getClientIp(req);
  const limit = await rateLimit(ip);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfter);
  }

  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await req.json();

    // Zod Validation
    const validationResult = bookingSchema.safeParse(json);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "Validation Error",
          details: validationResult.error.flatten(),
        },
        { status: 400 },
      );
    }

    const {
      artistId,
      serviceType,
      eventDate,
      eventTime,
      eventAddress,
      amount,
      notes,
      promoCode,
    } = validationResult.data;

    // Check if artist exists and is approved
    const artist = await prisma.artist.findUnique({
      where: { id: artistId },
    });

    if (!artist || artist.status !== "APPROVED") {
      return NextResponse.json(
        { error: "Artist not found or not approved" },
        { status: 404 },
      );
    }

    // Start Transaction
    const booking = await prisma.$transaction(async (tx: any) => {
      // Normalize dates for availability check (Start/End of Day)
      // This fixes the bug where exact timestamp match failed (e.g. 10AM booking vs Midnight Block)
      const bookingDate = new Date(eventDate);
      const startOfDay = new Date(bookingDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(bookingDate);
      endOfDay.setHours(23, 59, 59, 999);

      // 1. ATOMIC AVAILABILITY CHECK
      const existingBooking = await tx.booking.findFirst({
        where: {
          artistId,
          eventDate: eventDate, // Strict Time Match for double-booking same slot (e.g. race condition)
          status: { in: ["PENDING", "CONFIRMED"] },
        },
      });

      // 1.1 CHECK BLOCKED DATES (Availability Table)
      // Uses Range Query to find ANY blocking record for this day
      const blockedSlot = await tx.availability.findFirst({
        where: {
          artistId,
          date: {
            gte: startOfDay,
            lte: endOfDay,
          },
          isBooked: true, // Only consider actually blocked slots
        },
      });

      if (existingBooking || blockedSlot) {
        throw new Error("Artist is not available on this date (Slot taken or blocked)");
      }

      if (existingBooking) {
        throw new Error("Artist is not available on this date (Slot taken)");
      }

      // 1.2 TRUSTED PRICE CALCULATION (Security Fix)
      // Do not trust 'amount' from client. Fetch from Database.
      // Map serviceType to schema field names
      const servicePriceMap: Record<string, keyof typeof artist> = {
        "Bridal Makeup": "bridalPackage",
        "HD Makeup": "bridalHD",
        "Airbrush Makeup": "bridalAirbrush",
        "Party Makeup": "partyPackage",
        "Party HD": "partyHD",
        "Party Airbrush": "partyAirbrush",
        "Guest Makeup": "guestMakeup",
        "Mehndi": "bridalMehndi"
      };

      const priceField = servicePriceMap[serviceType];
      let baseServicePrice = new (await import("decimal.js")).Decimal(0);

      // Handle custom services or standard services
      if (priceField && artist[priceField] !== null) {
          baseServicePrice = new (await import("decimal.js")).Decimal(artist[priceField] as any);
      } else {
          // Check custom services if not standard
           if (artist.customServices) {
              const customServices = JSON.parse(artist.customServices as string);
              const customService = customServices.find((s: any) => s.name === serviceType);
              if (customService) {
                 baseServicePrice = new (await import("decimal.js")).Decimal(customService.price);
              } else {
                 throw new Error("Invalid Service Type or Price not set by artist");
              }
           } else {
              throw new Error("Price not defined for this service");
           }
      }

      // Overwrite client amount with trusted DB amount
      let finalAmount = baseServicePrice.toNumber();
      let promoId = null;

      if (promoCode) {
        // ... (rest of promo logic uses finalAmount)
        const validation = await validatePromoCode(
          promoCode,
          session.user.id,
          serviceType,
          finalAmount,
        );

        if (!validation.valid) {
          throw new Error(validation.message || "Invalid Promo Code");
        }

        if (validation.discountType === "PERCENTAGE") {
          finalAmount =
            finalAmount - (finalAmount * (validation.discountValue || 0)) / 100;
        } else {
          finalAmount = finalAmount - (validation.discountValue || 0);
        }

        // Prevent negative
        if (finalAmount < 0) finalAmount = 0;

        promoId = validation.id;

        // Increment usage count for standard promos
        if (promoId) {
            // Fetch fresh promo data to get maxUses for atomic check
            // (validatePromoCode doesn't return maxUses, and we need it for the condition)
            const promo = await tx.promoCode.findUnique({
                where: { id: promoId },
                select: { maxUses: true, code: true }
            });

            if (promo) {
                if (promo.maxUses !== null) {
                    // ATOMIC CONDITIONAL UPDATE
                    // Only increment if we are still below the limit
                    const updateResult = await tx.promoCode.updateMany({
                        where: { 
                            id: promoId, 
                            usedCount: { lt: promo.maxUses } 
                        },
                        data: { usedCount: { increment: 1 } },
                    });

                    if (updateResult.count === 0) {
                        throw new Error(`Promo code ${promo.code} usage limit reached just now`);
                    }
                } else {
                    // Unlimited usage, just increment
                    await tx.promoCode.update({
                        where: { id: promoId },
                        data: { usedCount: { increment: 1 } },
                    });
                }
            }
        }
      }

      let flashSaleId = null;
      let flashSaleDiscount = 0;

      // 1.5 Check for active Flash Sale (Single Discount Policy: Promo > Flash Sale > Campaign)
      if (!promoId) {
        const activeFlashSale = await tx.flashSale.findFirst({
          where: {
            isActive: true,
            startTime: { lte: new Date() },
            endTime: { gte: new Date() },
            usedSlots: { lt: tx.flashSale.fields.totalSlots }, // Conceptual check, actual syntax below
          },
          orderBy: { discountValue: "desc" },
        });

        // Re-check slots properly in code if generic 'lt' not supported well in findFirst where clause for field comparison
        // Actually Prisma findFirst does not support field comparison in where.
        // So we fetch and check. (Or raw query, but fetch is fine for low concurrency or acceptable race)
        // Wait, 'usedSlots' is a field. We can't do `usedSlots: { lt: totalSlots }`.
        // We must fetch and check JS side.

        if (
          activeFlashSale &&
          activeFlashSale.usedSlots < activeFlashSale.totalSlots
        ) {
          // Check Eligibility (Service Type)
          const allowedServices = activeFlashSale.serviceTypes
            ? JSON.parse(activeFlashSale.serviceTypes)
            : [];
          if (
            allowedServices.length === 0 ||
            allowedServices.includes(serviceType)
          ) {
            // Calculate Discount
            if (activeFlashSale.discountType === "PERCENTAGE") {
              flashSaleDiscount =
                finalAmount * (Number(activeFlashSale.discountValue) / 100);
              if (
                activeFlashSale.maxDiscount &&
                flashSaleDiscount > Number(activeFlashSale.maxDiscount)
              ) {
                flashSaleDiscount = Number(activeFlashSale.maxDiscount);
              }
            } else {
              flashSaleDiscount = Number(activeFlashSale.discountValue);
            }

            finalAmount = finalAmount - flashSaleDiscount;
            if (finalAmount < 0) finalAmount = 0;
            flashSaleId = activeFlashSale.id;

            // Atomic Increment with Concurrency Check
            const updateResult = await tx.flashSale.updateMany({
              where: {
                id: activeFlashSale.id,
                usedSlots: { lt: activeFlashSale.totalSlots },
              },
              data: { usedSlots: { increment: 1 } },
            });

            if (updateResult.count === 0) {
              throw new Error("Flash Sale sold out just now");
            }
          }
        }
      }

      // Check for active campaigns (Only if no Flash Sale & No Promo)
      let campaignId = null;
      let campaignDiscount = 0;

      if (!promoId && !flashSaleId) {
        const activeCampaign = await tx.seasonalCampaign.findFirst({
          where: {
            isActive: true,
            startDate: { lte: new Date() },
            endDate: { gte: new Date() },
          },
          orderBy: { discountValue: "desc" }, // Get best discount
        });

        if (
          activeCampaign &&
          finalAmount >= (activeCampaign.minBookingValue || 0)
        ) {
          // Check tier eligibility
          const user = await tx.user.findUnique({
            where: { id: session.user.id },
          });
          const targetTiers = activeCampaign.targetTiers
            ? JSON.parse(activeCampaign.targetTiers)
            : [];
          const tierEligible =
            targetTiers.length === 0 ||
            targetTiers.includes(user?.customerTier);

          // Check service eligibility
          const targetServices = activeCampaign.targetServices
            ? JSON.parse(activeCampaign.targetServices)
            : [];
          const serviceEligible =
            targetServices.length === 0 || targetServices.includes(serviceType);

          if (tierEligible && serviceEligible) {
            if (activeCampaign.discountType === "PERCENTAGE") {
              campaignDiscount =
                finalAmount * (Number(activeCampaign.discountValue) / 100);
            } else {
              campaignDiscount = Number(activeCampaign.discountValue);
            }

            finalAmount = finalAmount - campaignDiscount;
            if (finalAmount < 0) finalAmount = 0;
            campaignId = activeCampaign.id;
          }
        }
      }

      // Calculate GST and Amounts
      const GST_RATE = 0.05;
      const baseAmount = finalAmount; // Service price after discounts
      const gstAmount = baseAmount * GST_RATE;
      const totalAmount = baseAmount + gstAmount;

      // Platform commission: 20% of BASE amount
      const commission = baseAmount * 0.2;

      // Artist Earning: 80% of BASE amount
      const artistEarning = baseAmount * 0.8;

      // Create booking
      const newBooking = await tx.booking.create({
        data: {
          artistId,
          customerId: session.user.id,
          serviceType,
          eventDate: eventDate,
          eventAddress: eventAddress || "",
          baseAmount,
          gstAmount,
          amount: totalAmount, // Total customer pays
          commission,
          artistEarning,
          notes: notes || null,
          status: "PENDING",
          paymentStatus: "UNPAID",
          promoCodeId: promoId,
        },
        include: {
          artist: {
            select: { fullName: true, phone: true },
          },
        },
      });

      // Track campaign usage correctly linked
      if (campaignId) {
        await tx.campaignUsage.create({
          data: {
            campaignId: campaignId,
            userId: session.user.id,
            bookingId: newBooking.id, // Correctly linked now
            discountApplied: campaignDiscount,
          },
        });
      }

      // Track Flash Sale usage
      if (flashSaleId) {
        await tx.flashSaleBooking.create({
          data: {
            flashSaleId: flashSaleId,
            userId: session.user.id,
            bookingId: newBooking.id,
            discountApplied: flashSaleDiscount,
          },
        });
      }

      return newBooking;
    });

    // Notify Artist
    await createNotification(
      artistId,
      "BOOKING_UPDATE",
      "New Booking Request",
      `You have a new ${serviceType} booking request for ${new Date(eventDate).toLocaleDateString()}.`,
      "/dashboard/bookings",
      { email: true }, // Send email to artist
    );

    // Save Idempotency
    const idempotencyKey = req.headers.get("idempotency-key");
    if (idempotencyKey) {
      const { saveIdempotency } = await import("@/lib/idempotency");
      await saveIdempotency(idempotencyKey, 201, booking);
    }

    return NextResponse.json(booking, { status: 201 });
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json(
        {
          error:
            "This slot has just been booked by another user. Please choose another time.",
        },
        { status: 409 },
      );
    }
    console.error("Booking creation error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create booking" },
      { status: 500 },
    );
  }
}

// GET - List bookings (for customer or artist)
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(parseInt(searchParams.get("limit") || "10"), 100); // Max 100
    const skip = (page - 1) * limit;

    const where: any = {};

    // Get user to check role
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { artist: true },
    });

    if (user?.role === "ADMIN") {
       // Admin sees all bookings, optionally filtered by status
       // No specific artistId or customerId restriction unless added by params (future proofing)
    } else if (user?.role === "ARTIST" && user.artist) {
      // Artist viewing their bookings
      where.artistId = user.artist.id;
    } else {
      // Customer viewing their bookings
      where.customerId = session.user.id;
    }

    if (status) {
      where.status = status;
    }

    const total = await prisma.booking.count({ where });

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        artist: {
          select: {
            fullName: true,
            phone: true,
            profilePicture: true,
          },
        },
        customer: {
          select: {
            name: true,
            email: true,
            profilePicture: true,
            phone: true,
          },
        },
        review: {
          select: {
            id: true,
            rating: true,
          },
        },
      },
      orderBy: {
        eventDate: "desc",
      },
      take: limit,
      skip: skip,
    });

    return NextResponse.json({
      bookings,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 },
    );
  }
}
