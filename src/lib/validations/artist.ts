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
  instagram: z.string().url().optional().or(z.literal("")),
  facebook: z.string().url().optional().or(z.literal("")),

  // Pricing (Preprocess strings to numbers)
  bridalPackage: z.preprocess(
    (val) => Number(val),
    z.number().min(0).optional(),
  ),
  bridalHD: z.preprocess((val) => Number(val), z.number().min(0).optional()),
  bridalAirbrush: z.preprocess(
    (val) => Number(val),
    z.number().min(0).optional(),
  ),
  partyPackage: z.preprocess(
    (val) => Number(val),
    z.number().min(0).optional(),
  ),

  // Verification
  aadhaarNumber: z.string().length(12, "Aadhaar must be 12 digits"),
  panNumber: z
    .string()
    .length(10, "PAN must be 10 chars")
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
