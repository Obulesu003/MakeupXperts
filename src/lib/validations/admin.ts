import { z } from "zod";

// ============================================
// ADMIN VALIDATION SCHEMAS
// ============================================

// Pagination (reusable)
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

// ID validation
export const idSchema = z.string().cuid().or(z.string().uuid());

// ============================================
// ARTIST MANAGEMENT
// ============================================

export const updateArtistSchema = z.object({
  id: idSchema,
  status: z.enum(["PENDING", "APPROVED", "SUSPENDED", "REJECTED"]).optional(),
  featured: z.boolean().optional(),
});

export const artistFilterSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "SUSPENDED", "REJECTED"]).optional(),
  featured: z.enum(["true", "false"]).optional(),
  search: z.string().max(100).optional(),
});

// ============================================
// CUSTOMER MANAGEMENT
// ============================================

export const customerFilterSchema = z.object({
  status: z.enum(["ACTIVE", "WARNING", "RESTRICTED", "SUSPENDED", "BANNED"]).optional(),
  search: z.string().max(100).optional(),
});

export const customerActionSchema = z.object({
  action: z.enum(["UPDATE_NOTE", "UPDATE_STATUS", "ADJUST_POINTS"]),
  value: z.string().or(z.number()).optional(),
  note: z.string().max(1000).optional(),
});

// ============================================
// CAMPAIGNS
// ============================================

export const createCampaignSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(500).optional(),
  campaignType: z.enum(["SEASONAL", "FESTIVAL", "WEDDING_SEASON", "SPECIAL_EVENT"]).default("SEASONAL"),
  occasion: z.string().max(50).default("CUSTOM"),
  discountType: z.enum(["PERCENTAGE", "FIXED"]).default("PERCENTAGE"),
  discountValue: z.number().positive().max(100), // Max 100% or 100 rupees for FIXED
  minBookingValue: z.number().nonnegative().optional(),
  targetTiers: z.array(z.enum(["BRONZE", "SILVER", "GOLD", "PLATINUM", "VIP"])).optional(),
  targetServices: z.array(z.string()).optional(),
  startDate: z.string().or(z.date()).transform(val => new Date(val)),
  endDate: z.string().or(z.date()).transform(val => new Date(val)),
  autoActivate: z.boolean().default(true),
});

export const updateCampaignSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  discountType: z.enum(["PERCENTAGE", "FIXED"]).optional(),
  discountValue: z.number().positive().max(100).optional(),
  minBookingValue: z.number().nonnegative().optional(),
  targetTiers: z.array(z.enum(["BRONZE", "SILVER", "GOLD", "PLATINUM", "VIP"])).optional(),
  targetServices: z.array(z.string()).optional(),
  startDate: z.string().or(z.date()).transform(val => new Date(val)).optional(),
  endDate: z.string().or(z.date()).transform(val => new Date(val)).optional(),
  isActive: z.boolean().optional(),
  autoActivate: z.boolean().optional(),
});

// ============================================
// FLASH SALES
// ============================================

export const createFlashSaleSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(500).optional(),
  discountType: z.enum(["PERCENTAGE", "FIXED_AMOUNT"]).default("PERCENTAGE"),
  discountValue: z.number().positive().max(100),
  maxDiscount: z.number().positive().optional(),
  minTier: z.enum(["BRONZE", "SILVER", "GOLD", "PLATINUM", "VIP"]).default("BRONZE"),
  allowedTiers: z.array(z.enum(["BRONZE", "SILVER", "GOLD", "PLATINUM", "VIP"])).optional(),
  totalSlots: z.number().int().positive().max(10000).default(50),
  maxPerCustomer: z.number().int().positive().max(10).default(1),
  startTime: z.string().or(z.date()).transform(val => new Date(val)),
  endTime: z.string().or(z.date()).transform(val => new Date(val)),
  targetServices: z.array(z.string()).optional(),
  targetArtists: z.array(z.string()).optional(),
});

// ============================================
// PROMO CODES
// ============================================

export const createPromoSchema = z.object({
  code: z.string().min(3, "Code too short").max(20).toUpperCase(),
  description: z.string().max(200).optional(),
  discountType: z.enum(["PERCENTAGE", "FIXED"]),
  discountValue: z.number().positive().max(10000), // Max 10000 rupees
  minOrder: z.number().nonnegative().optional(),
  maxUses: z.number().int().positive().max(100000).optional(),
  validUntil: z.string().or(z.date()).transform(val => new Date(val)).optional(),
  applicableServices: z.string().optional(), // JSON string
  targetUserId: z.string().cuid().optional(),
});

export const updatePromoSchema = z.object({
  id: idSchema,
  isActive: z.boolean(),
});

// ============================================
// PAYOUTS
// ============================================

export const payoutFilterSchema = z.object({
  status: z.enum(["PENDING", "PROCESSING", "COMPLETED", "REJECTED", "EMERGENCY"]).optional(),
  artistId: z.string().cuid().optional(),
  ...paginationSchema.shape,
});

export const updatePayoutSchema = z.object({
  id: idSchema,
  status: z.enum(["PENDING", "PROCESSING", "COMPLETED", "REJECTED"]).optional(),
  transactionId: z.string().max(100).optional(),
  notes: z.string().max(500).optional(),
});

export const approvePayoutSchema = z.object({
  payoutId: idSchema,
  action: z.enum(["approve", "reject"]),
  notes: z.string().max(500).optional(),
  transactionId: z.string().max(100).optional(),
});

export const bulkPayoutSchema = z.object({
  action: z.enum(["bulk_complete", "import_statement"]),
  payouts: z.array(z.object({
    id: idSchema.optional(),
    transactionId: z.string().max(100).optional(),
    amount: z.number().positive().optional(),
    date: z.string().optional(),
  })),
});

// ============================================
// REPUTATION
// ============================================

export const resolveAlertSchema = z.object({
  alertId: idSchema,
  action: z.enum(["DISMISS", "WARN", "RESTRICT", "SUSPEND", "BAN"]).optional(),
  notes: z.string().max(1000).optional(),
});

// ============================================
// RECORDS PAYOUT FOR ARTIST
// ============================================

export const recordPayoutSchema = z.object({
  amount: z.number().positive().min(100, "Minimum payout is ₹100"),
  transactionId: z.string().max(100).optional(),
  notes: z.string().max(500).optional(),
  status: z.enum(["PENDING", "COMPLETED"]).default("COMPLETED"),
});

// ============================================
// TYPE EXPORTS
// ============================================

export type PaginationSchema = z.infer<typeof paginationSchema>;
export type UpdateArtistSchema = z.infer<typeof updateArtistSchema>;
export type CreateCampaignSchema = z.infer<typeof createCampaignSchema>;
export type CreateFlashSaleSchema = z.infer<typeof createFlashSaleSchema>;
export type CreatePromoSchema = z.infer<typeof createPromoSchema>;
export type CustomerActionSchema = z.infer<typeof customerActionSchema>;
export type ResolveAlertSchema = z.infer<typeof resolveAlertSchema>;
