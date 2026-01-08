import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { 
  verifyArtistAccess, 
  auditArtistAction, 
  artistValidationErrorResponse,
  getClientIp
} from "@/lib/artist-utils";
import { createAvailabilitySchema, uuidOrCuidSchema } from "@/lib/validations/artist";
import { ZodError } from "zod";

// GET - Fetch artist's availability blocks
export async function GET(req: NextRequest) {
  try {
    // Unified auth + rate limiting
    const auth = await verifyArtistAccess(req, "artist-read");
    if (!auth.success) return auth.response;

    const blocks = await prisma.availability.findMany({
      where: {
        artist: { userId: auth.userId },
        date: { gte: new Date() }, // Only future blocks
      },
      orderBy: { date: "asc" },
      take: 100, // Limit results
    });

    return NextResponse.json({
      success: true,
      blocks,
      count: blocks.length,
    });
  } catch (error) {
    console.error("Error fetching availability:", error);
    return NextResponse.json(
      { error: "Failed to fetch availability" },
      { status: 500 }
    );
  }
}

// POST - Create a new availability block
export async function POST(req: NextRequest) {
  try {
    // Unified auth + rate limiting
    const auth = await verifyArtistAccess(req, "artist-write");
    if (!auth.success) return auth.response;

    const body = await req.json();
    const { date, slot } = body;

    // Validate date
    if (!date) {
      return NextResponse.json(
        { error: "Date is required" },
        { status: 400 }
      );
    }

    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) {
      return NextResponse.json(
        { error: "Invalid date format" },
        { status: 400 }
      );
    }

    // Date must be in the future
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (parsedDate < today) {
      return NextResponse.json(
        { error: "Date must be in the future" },
        { status: 400 }
      );
    }

    // Validate slot
    const validSlots = ["MORNING", "AFTERNOON", "EVENING", "FULL_DAY"];
    if (slot && !validSlots.includes(slot)) {
      return NextResponse.json(
        { error: `Invalid slot. Must be one of: ${validSlots.join(", ")}` },
        { status: 400 }
      );
    }

    // Check for duplicate blocks on same date/slot
    const existingBlock = await prisma.availability.findFirst({
      where: {
        artistId: auth.artistId,
        date: parsedDate,
        slot: slot || "FULL_DAY",
      },
    });

    if (existingBlock) {
      return NextResponse.json(
        { error: "Availability block already exists for this date and slot" },
        { status: 409 }
      );
    }

    const block = await prisma.availability.create({
      data: {
        artistId: auth.artistId,
        date: parsedDate,
        slot: slot || "FULL_DAY",
        isBooked: false,
      },
    });

    // Audit log
    auditArtistAction({
      action: "availability_created",
      artistId: auth.artistId,
      targetId: block.id,
      targetType: "availability",
      details: { date: parsedDate.toISOString(), slot: slot || "FULL_DAY" },
      ip: getClientIp(req),
    });

    return NextResponse.json({
      success: true,
      block,
    });
  } catch (error) {
    console.error("Error creating availability:", error);
    return NextResponse.json(
      { error: "Failed to create availability block" },
      { status: 500 }
    );
  }
}

// DELETE - Remove an availability block
export async function DELETE(req: NextRequest) {
  try {
    // Unified auth + rate limiting
    const auth = await verifyArtistAccess(req, "artist-delete");
    if (!auth.success) return auth.response;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    // Validate ID format
    if (!id) {
      return NextResponse.json(
        { error: "ID is required" },
        { status: 400 }
      );
    }

    try {
      uuidOrCuidSchema.parse(id);
    } catch {
      return NextResponse.json(
        { error: "Invalid ID format" },
        { status: 400 }
      );
    }

    // Verify ownership before deletion
    const block = await prisma.availability.findUnique({
      where: { id },
      select: { id: true, artistId: true },
    });

    if (!block) {
      return NextResponse.json(
        { error: "Availability block not found" },
        { status: 404 }
      );
    }

    if (block.artistId !== auth.artistId) {
      return NextResponse.json(
        { error: "You do not have permission to delete this block" },
        { status: 403 }
      );
    }

    await prisma.availability.delete({ where: { id } });

    // Audit log
    auditArtistAction({
      action: "availability_deleted",
      artistId: auth.artistId,
      targetId: id,
      targetType: "availability",
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting availability:", error);
    return NextResponse.json(
      { error: "Failed to delete availability block" },
      { status: 500 }
    );
  }
}
