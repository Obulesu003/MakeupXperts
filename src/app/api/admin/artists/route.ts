import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { 
  verifyAdminAccess, 
  auditLog, 
  paginationMeta,
  validationErrorResponse,
  isValidId,
  invalidIdResponse 
} from "@/lib/admin-utils";
import { 
  updateArtistSchema, 
  artistFilterSchema,
  paginationSchema 
} from "@/lib/validations/admin";
import { getClientIp } from "@/lib/rate-limit";

// GET - Fetch all artists with filters and pagination
export async function GET(req: NextRequest) {
  const auth = await verifyAdminAccess(req, "admin-read");
  if (!auth.success) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    
    // Parse and validate query params
    const filters = artistFilterSchema.safeParse({
      status: searchParams.get("status"),
      featured: searchParams.get("featured"),
      search: searchParams.get("search"),
    });
    
    const pagination = paginationSchema.safeParse({
      page: searchParams.get("page"),
      limit: searchParams.get("limit"),
    });
    
    const { page, limit } = pagination.success ? pagination.data : { page: 1, limit: 20 };
    const { status, featured, search } = filters.success ? filters.data : {};

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (featured === "true") {
      where.featured = true;
    }

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: "insensitive" } },
        { city: { contains: search, mode: "insensitive" } },
        { phone: { contains: search } },
      ];
    }

    const [artists, total] = await Promise.all([
      prisma.artist.findMany({
        where,
        include: {
          user: { select: { email: true, profilePicture: true } },
          _count: { select: { bookings: true, reviews: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.artist.count({ where }),
    ]);

    return NextResponse.json({
      data: artists,
      pagination: paginationMeta(page, limit, total),
    });
  } catch (error) {
    console.error("Error fetching artists:", error);
    return NextResponse.json(
      { error: "Failed to fetch artists" },
      { status: 500 },
    );
  }
}

// PATCH - Update artist (status, featured)
export async function PATCH(req: NextRequest) {
  const auth = await verifyAdminAccess(req, "admin-write");
  if (!auth.success) return auth.response;

  try {
    const body = await req.json();
    
    // Validate request body
    const validation = updateArtistSchema.safeParse(body);
    if (!validation.success) {
      return validationErrorResponse(validation.error);
    }
    
    const { id, status, featured } = validation.data;

    // Build update data
    const updateData: any = {};
    if (status !== undefined) updateData.status = status;
    if (featured !== undefined) updateData.featured = featured;

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "No update fields provided" },
        { status: 400 }
      );
    }

    const artist = await prisma.artist.update({
      where: { id },
      data: updateData,
      include: {
        user: true, // Fetch user to get email for notification
      },
    });

    // Notify Artist on Status Change
    // Notify Artist on Status Change
    if (status && artist.user?.email) {
      try {
        const { sendArtistWelcomeEmail, sendArtistRejectionEmail } = await import("@/lib/emailNotifications");
        
        if (status === "APPROVED") {
          await sendArtistWelcomeEmail(artist.user.email, artist.fullName);
        } else if (status === "REJECTED" || status === "SUSPENDED") {
          const reason = "Profile does not meet criteria or violated terms.";
          await sendArtistRejectionEmail(artist.user.email, artist.fullName, reason);
        }
      } catch (emailError) {
        console.error("Failed to send status notification email:", emailError);
        // Don't fail the request, just log it
      }
    }

    // Audit log
    const action = status === "APPROVED" ? "artist_approved" 
      : status === "SUSPENDED" ? "artist_suspended"
      : featured ? "artist_featured"
      : "artist_approved"; // default
      
    auditLog({
      action,
      adminId: auth.adminId,
      targetId: id,
      targetType: "artist",
      details: { status, featured },
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true, artist });
  } catch (error: any) {
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }
    console.error("Error updating artist:", error);
    return NextResponse.json(
      { error: "Failed to update artist" },
      { status: 500 },
    );
  }
}

// DELETE - Remove artist
export async function DELETE(req: NextRequest) {
  const auth = await verifyAdminAccess(req, "admin-delete");
  if (!auth.success) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!isValidId(id)) {
      return invalidIdResponse("Artist ID");
    }

    // Delete artist (cascades to user due to schema)
    await prisma.artist.delete({ where: { id } });

    // Audit log
    auditLog({
      action: "artist_deleted",
      adminId: auth.adminId,
      targetId: id,
      targetType: "artist",
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }
    console.error("Error deleting artist:", error);
    return NextResponse.json(
      { error: "Failed to delete artist" },
      { status: 500 },
    );
  }
}
