import { z } from "zod";

// ============================================
// COMMON SCHEMAS
// ============================================

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});

export const idParamSchema = z.object({
  id: z.string().cuid().or(z.string().uuid()),
});

// ============================================
// AUTH SCHEMAS
// ============================================

export const registerSchema = z.object({
  email: z.string().email("Invalid email format").max(255),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password too long")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  fullName: z.string().min(2, "Name is too short").max(100),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Invalid phone number")
    .optional(),
  location: z.string().min(3).max(200).optional(),
  area: z.string().max(100).optional(),
  referralSource: z.string().max(50).optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

export const otpSchema = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/, "Invalid phone number"),
  otp: z.string().length(6, "OTP must be 6 digits").optional(),
});

export const resetPasswordSchema = z.object({
  email: z.string().email("Invalid email format"),
  token: z.string().min(1).max(512).optional(),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .optional(),
});

// ============================================
// PAYMENT SCHEMAS
// ============================================

export const createOrderSchema = z.object({
  bookingId: z.string().cuid("Invalid booking ID"),
  amount: z.number().positive("Amount must be positive"),
});

export const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().min(1, "Order ID is required").max(128),
  razorpay_payment_id: z.string().min(1, "Payment ID is required").max(128),
  razorpay_signature: z.string().min(1, "Signature is required").max(128),
  bookingId: z.string().cuid("Invalid booking ID"),
});

export const refundSchema = z.object({
  bookingId: z.string().cuid("Invalid booking ID"),
  reason: z.string().min(10, "Please provide a reason").max(500),
  amount: z.number().positive().optional(), // Partial refund
});

// ============================================
// BOOKING SCHEMAS
// ============================================

export const bookingSchema = z.object({
  artistId: z.string().cuid("Invalid artist ID"),
  serviceType: z.enum([
    "BRIDAL",
    "PARTY",
    "ENGAGEMENT",
    "PHOTOSHOOT",
    "OTHER",
  ]),
  eventDate: z
    .string()
    .or(z.date())
    .transform((val) => new Date(val)),
  eventTime: z.string().optional(),
  eventAddress: z
    .string()
    .min(5, "Address must be at least 5 characters")
    .max(500),
  amount: z.number().positive("Amount must be positive"),
  notes: z.string().max(1000).optional(),
  promoCode: z.string().max(50).optional(),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "COMPLETED",
    "CANCELLED",
    "DISPUTED",
  ]),
  cancellationReason: z.string().max(500).optional(),
});

// ============================================
// REVIEW SCHEMAS
// ============================================

export const reviewSchema = z.object({
  bookingId: z.string().cuid("Invalid booking ID"),
  artistId: z.string().cuid("Invalid artist ID"),
  rating: z.number().min(1).max(5),
  comment: z.string().max(1000, "Comment is too long").optional(),
});

// ============================================
// PROFILE SCHEMAS
// ============================================

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Invalid phone number")
    .optional(),
  address: z.string().max(500).optional(),
  city: z.string().max(100).optional(),
  area: z.string().max(100).optional(),
  profilePicture: z.string().url().max(2048).optional(),
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Must be YYYY-MM-DD format")
    .optional()
    .nullable(),
});

export const completeProfileSchema = z.object({
  name: z.string().min(2, "Name is required").max(100),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Invalid phone number"),
  address: z.string().min(5, "Address is required").max(500),
  city: z.string().min(2, "City is required").max(100),
  area: z.string().max(100).optional(),
});

// ============================================
// ARTIST SCHEMAS
// ============================================

export const artistProfileSchema = z.object({
  fullName: z.string().min(2).max(100),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Invalid phone number"),
  serviceAreas: z.array(z.string().max(100)).max(20),
  services: z.array(z.string()).min(1).max(10),
  pricing: z.record(z.string(), z.number().positive()),
  bio: z.string().max(2000).optional(),
  experience: z.number().nonnegative().max(50).optional(),
  profilePicture: z.string().url().max(2048).optional(),
});

export const availabilitySchema = z.object({
  date: z
    .string()
    .or(z.date())
    .transform((val) => new Date(val)),
  isBooked: z.boolean(),
  notes: z.string().max(500).optional(),
});

export const bankDetailsSchema = z.object({
  accountNumber: z
    .string()
    .regex(/^\d{9,18}$/, "Invalid account number"),
  ifscCode: z
    .string()
    .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC code"),
  accountHolderName: z.string().min(2).max(100),
  upiId: z.string().email().optional(), // UPI ID format
});

export const payoutRequestSchema = z.object({
  amount: z.number().positive().min(100, "Minimum payout is ₹100"),
  isEmergency: z.boolean().default(false),
});

// ============================================
// UPLOAD SCHEMAS
// ============================================

export const uploadSchema = z.object({
  type: z.enum(["profile", "portfolio", "id-proof", "other"]).default("other"),
  maxSize: z.number().max(10 * 1024 * 1024).optional(), // 10MB max
});

// ============================================
// ADMIN SCHEMAS
// ============================================

export const adminUserActionSchema = z.object({
  userId: z.string().cuid("Invalid user ID"),
  action: z.enum(["SUSPEND", "UNSUSPEND", "BAN", "VERIFY", "UNVERIFY"]),
  reason: z.string().max(500).optional(),
});

export const adminArtistActionSchema = z.object({
  artistId: z.string().cuid("Invalid artist ID"),
  action: z.enum(["APPROVE", "REJECT", "SUSPEND", "UNSUSPEND", "FEATURE"]),
  reason: z.string().max(500).optional(),
});

export const adminSettingsSchema = z.object({
  key: z.string().min(1).max(100),
  value: z.string().max(10000),
});

export const resolveAlertSchema = z.object({
  alertId: z.string().cuid("Invalid alert ID"),
  resolution: z.string().min(10).max(1000),
  action: z.enum(["DISMISS", "WARN", "RESTRICT", "BAN"]),
});

// ============================================
// PROMO CODE SCHEMAS
// ============================================

export const validatePromoSchema = z.object({
  code: z.string().min(3).max(50),
  serviceType: z.string().max(50).optional(),
  amount: z.number().positive().optional(),
});

// ============================================
// NOTIFICATION SCHEMAS
// ============================================

export const notificationSchema = z.object({
  userId: z.string().cuid("Invalid user ID"),
  type: z.string().min(1).max(50),
  title: z.string().min(1).max(200),
  message: z.string().min(1).max(1000),
  link: z.string().url().optional(),
});

// ============================================
// CHAT SCHEMAS
// ============================================

export const sendMessageSchema = z.object({
  conversationId: z.string().cuid("Invalid conversation ID"),
  content: z.string().min(1).max(2000),
  type: z.enum(["TEXT", "IMAGE", "FILE"]).default("TEXT"),
});

export const createConversationSchema = z.object({
  participantId: z.string().cuid("Invalid participant ID"),
  bookingId: z.string().cuid().optional(),
});

// ============================================
// TYPE EXPORTS
// ============================================

export type RegisterSchema = z.infer<typeof registerSchema>;
export type LoginSchema = z.infer<typeof loginSchema>;
export type BookingSchema = z.infer<typeof bookingSchema>;
export type ReviewSchema = z.infer<typeof reviewSchema>;
export type CreateOrderSchema = z.infer<typeof createOrderSchema>;
export type VerifyPaymentSchema = z.infer<typeof verifyPaymentSchema>;
