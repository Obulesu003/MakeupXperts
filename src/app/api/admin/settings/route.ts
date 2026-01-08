import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { verifyAdminAccess, auditLog } from "@/lib/admin-utils";
import { getClientIp } from "@/lib/rate-limit";

// Default settings (used as fallback if not in DB)
const DEFAULT_SETTINGS = {
  commissionRate: "20",
  minPayout: "1000",
  featuredArtistPrice: "500",
  maintenanceMode: "false",
  gstRate: "5",
  platformName: "Makeup Xpert",
};

// GET - Get platform settings from database
export async function GET(request: NextRequest) {
  // 1. Strict DB-Verified Auth + Rate Limiting
  const auth = await verifyAdminAccess(request, "admin-read");
  if (!auth.success) return auth.response;

  try {
    // Fetch all settings from database
    const dbSettings = await prisma.platformSetting.findMany();
    
    // Build settings object, using defaults for missing keys
    const settings: Record<string, string | number | boolean> = {};
    
    for (const key of Object.keys(DEFAULT_SETTINGS)) {
      const dbSetting = dbSettings.find(s => s.key === key);
      const value = dbSetting?.value ?? DEFAULT_SETTINGS[key as keyof typeof DEFAULT_SETTINGS];
      
      // Parse boolean and number values
      if (value === "true" || value === "false") {
        settings[key] = value === "true";
      } else if (!isNaN(Number(value)) && key !== 'platformName') {
        settings[key] = Number(value);
      } else {
        settings[key] = value;
      }
    }

    return NextResponse.json(settings);
  } catch (error) {
    logger.error("Error fetching settings", { error });
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

// POST - Update platform settings in database
export async function POST(request: NextRequest) {
  // 1. Strict DB-Verified Auth + Rate Limiting
  const auth = await verifyAdminAccess(request, "admin-write");
  if (!auth.success) return auth.response;

  try {
    const body = await request.json();
    
    // Whitelist allowed settings keys
    const allowedKeys = Object.keys(DEFAULT_SETTINGS);
    const updates: { key: string; value: string }[] = [];
    
    for (const [key, value] of Object.entries(body)) {
      if (allowedKeys.includes(key)) {
        updates.push({ 
          key, 
          value: String(value) // Store all values as strings
        });
      }
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { error: "No valid settings provided" },
        { status: 400 }
      );
    }

    // Upsert each setting
    const results = await Promise.all(
      updates.map(({ key, value }) =>
        prisma.platformSetting.upsert({
          where: { key },
          create: { key, value },
          update: { value },
        })
      )
    );

    // Audit log
    auditLog({
      action: "settings_updated",
      adminId: auth.adminId,
      details: { keys: updates.map(u => u.key) },
      ip: getClientIp(request),
    });

    // Fetch and return updated settings
    const allSettings = await prisma.platformSetting.findMany();
    const settings: Record<string, string | number | boolean> = {};
    
    for (const key of allowedKeys) {
      const dbSetting = allSettings.find(s => s.key === key);
      const value = dbSetting?.value ?? DEFAULT_SETTINGS[key as keyof typeof DEFAULT_SETTINGS];
      
      if (value === "true" || value === "false") {
        settings[key] = value === "true";
      } else if (!isNaN(Number(value)) && key !== 'platformName') {
        settings[key] = Number(value);
      } else {
        settings[key] = value;
      }
    }

    return NextResponse.json({ success: true, settings });
  } catch (error) {
    logger.error("Error updating settings", { error });
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    );
  }
}
