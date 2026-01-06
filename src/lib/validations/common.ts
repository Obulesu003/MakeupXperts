import { z } from "zod";

export const reviewSchema = z.object({
  bookingId: z.string().min(1, "Booking ID is required"),
  artistId: z.string().min(1, "Artist ID is required"),
  rating: z.number().min(1).max(5),
  comment: z.string().max(500, "Comment is too long").optional(),
});

export const registerSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  fullName: z.string().min(2, "Name is too short"),
  phone: z.string().regex(/^[0-9]{10}$/, "Invalid phone number"),
  location: z.string().min(3),
  area: z.string().optional(),
  referralSource: z.string().optional(),
  // role is explicitly excluded/ignored on input
});

export type ReviewSchema = z.infer<typeof reviewSchema>;
export type RegisterSchema = z.infer<typeof registerSchema>;
