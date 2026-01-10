import { z } from "zod";

export const artistProfileSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Invalid Indian phone number"),
  address: z.string().min(5),
  city: z.string().min(2),
  area: z.string().min(2),
  experience: z.preprocess((val) => Number(val), z.number().min(0).max(50)),
  expertise: z.array(z.string()).min(1, "Select at least one expertise"),
  customExpertise: z.array(z.string()).optional(),
  bio: z.string().max(1000).optional(),

  // URLs & Links
  instagram: z.string().optional().or(z.literal("")),
  facebook: z.string().optional().or(z.literal("")),

  // Pricing (Preprocess strings to numbers safely)
  bridalPackage: z.preprocess(
    (val) => (val === "" || val === undefined || val === null) ? undefined : Number(val),
    z.number().min(0).optional(),
  ),
  bridalHD: z.preprocess(
    (val) => (val === "" || val === undefined || val === null) ? undefined : Number(val), 
    z.number().min(0).optional()
  ),
  bridalAirbrush: z.preprocess(
    (val) => (val === "" || val === undefined || val === null) ? undefined : Number(val),
    z.number().min(0).optional(),
  ),
  partyPackage: z.preprocess(
    (val) => (val === "" || val === undefined || val === null) ? undefined : Number(val),
    z.number().min(0).optional(),
  ),

  // Verification
  aadhaarNumber: z.string()
    .transform(v => v.replace(/\s/g, ""))
    .pipe(z.string().length(12, "Aadhaar must be 12 digits")),
  panNumber: z
    .string()
    .transform(v => v.replace(/\s/g, ""))
    .pipe(z.string().length(10, "PAN must be 10 chars").optional().or(z.literal("")))
    .optional()
    .or(z.literal("")),

  // Image URLs
  profilePicture: z.string().url(),
  aadhaarFrontUrl: z.string().url(),
  aadhaarBackUrl: z.string().url(),
  panCardUrl: z.string().url(),
  certificationUrl: z.string().url().optional().or(z.literal("")),
  videoIntroUrl: z.string().url().optional().or(z.literal("")),
});

export type ArtistProfileInput = z.infer<typeof artistProfileSchema>;

// ============================================
// COMMON VALIDATORS
// ============================================

export const uuidOrCuidSchema = z.string()
  .refine(
    (val) => /^c[a-z0-9]{8,}$/i.test(val) || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val),
    "Invalid ID format"
  );

// ============================================
// PROFILE UPDATE SCHEMA
// ============================================

export const socialLinksSchema = z.object({
  instagram: z.string().url().optional().or(z.literal("")),
  facebook: z.string().url().optional().or(z.literal("")),
  youtube: z.string().url().optional().or(z.literal("")),
  website: z.string().url().optional().or(z.literal("")),
}).optional();

export const customServiceSchema = z.object({
  name: z.string().min(1, "Service name is required").max(100),
  price: z.number().min(0, "Price must be positive"),
  description: z.string().max(500).optional(),
});

export const updateProfileSchema = z.object({
  displayName: z.string().min(2).max(100).optional(),
  bio: z.string().max(2000).optional(),
  expertise: z.array(z.string()).optional(),
  yearsOfExperience: z.number().min(0).max(60).optional(),
  location: z.string().max(200).optional(),
  servicePriceMin: z.number().min(0).optional(),
  servicePriceMax: z.number().min(0).optional(),
  socialLinks: socialLinksSchema,
  customServices: z.array(customServiceSchema).optional(),
  languages: z.array(z.string()).optional(),
  availableForTravel: z.boolean().optional(),
  travelRadius: z.number().min(0).max(1000).optional(),
});

// ============================================
// BANK DETAILS SCHEMAS
// ============================================

export const bankDetailsSchema = z.object({
  accountHolderName: z.string()
    .min(2, "Account holder name must be at least 2 characters")
    .max(100, "Account holder name must be less than 100 characters")
    .regex(/^[a-zA-Z\s.'-]+$/, "Account holder name can only contain letters, spaces, periods, apostrophes, and hyphens"),
  accountNumber: z.string()
    .min(9, "Account number must be at least 9 digits")
    .max(18, "Account number must be less than 18 digits")
    .regex(/^\d+$/, "Account number must contain only digits"),
  confirmAccountNumber: z.string(),
  ifscCode: z.string()
    .length(11, "IFSC code must be exactly 11 characters")
    .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC code format"),
  bankName: z.string()
    .min(2, "Bank name is required")
    .max(100, "Bank name must be less than 100 characters"),
  branchName: z.string()
    .max(100, "Branch name must be less than 100 characters")
    .optional(),
  accountType: z.enum(["savings", "current"]).optional().default("savings"),
}).refine(
  (data) => data.accountNumber === data.confirmAccountNumber,
  {
    message: "Account numbers do not match",
    path: ["confirmAccountNumber"],
  }
);

// ============================================
// AVAILABILITY SCHEMAS
// ============================================

export const createAvailabilitySchema = z.object({
  startDate: z.string(),
  endDate: z.string(),
  reason: z.string().max(500).optional(),
  isRecurring: z.boolean().optional().default(false),
}).refine(
  (data) => new Date(data.startDate) <= new Date(data.endDate),
  {
    message: "Start date must be before or equal to end date",
    path: ["endDate"],
  }
);

export const deleteAvailabilitySchema = z.object({
  id: uuidOrCuidSchema,
});

// ============================================
// PAYOUT SCHEMAS
// ============================================

export const requestPayoutSchema = z.object({
  amount: z.number()
    .min(100, "Minimum payout amount is ₹100")
    .max(500000, "Maximum payout amount is ₹5,00,000"),
  notes: z.string().max(500).optional(),
});

export const emergencyPayoutSchema = z.object({
  amount: z.number()
    .min(100, "Minimum emergency payout amount is ₹100")
    .max(100000, "Maximum emergency payout is ₹1,00,000"),
  reason: z.string()
    .min(10, "Please provide a reason for the emergency withdrawal")
    .max(1000, "Reason must be less than 1000 characters"),
  urgencyLevel: z.enum(["urgent", "critical"]).optional().default("urgent"),
});

// ============================================
// COMPLAINT SCHEMAS
// ============================================

export const submitComplaintSchema = z.object({
  bookingId: uuidOrCuidSchema,
  customerId: uuidOrCuidSchema,
  complaintType: z.enum([
    "NO_SHOW",
    "LATE_ARRIVAL",
    "RUDE_BEHAVIOR",
    "PAYMENT_ISSUE",
    "HARASSMENT",
    "OTHER"
  ]),
  description: z.string()
    .min(20, "Description must be at least 20 characters")
    .max(2000, "Description must be less than 2000 characters"),
  evidence: z.array(z.string().url()).max(5).optional(),
});

// ============================================
// ANALYTICS SCHEMAS
// ============================================

export const trackAnalyticsSchema = z.object({
  eventType: z.enum(["profile_view", "inquiry", "service_click", "contact_click"]),
  referrerSource: z.string().max(200).optional(),
  metadata: z.record(z.any()).optional(),
});

// ============================================
// QUERY PARAM SCHEMAS
// ============================================

export const paginationQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

export const bookingsQuerySchema = paginationQuerySchema.extend({
  status: z.enum(["all", "pending", "confirmed", "completed", "cancelled"]).optional().default("all"),
  sortBy: z.enum(["date", "price", "status"]).optional().default("date"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
});
