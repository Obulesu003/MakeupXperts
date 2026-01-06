import { z } from "zod";

export const bookingSchema = z.object({
  artistId: z.string().min(1, "Artist ID is required"),
  serviceType: z.string().min(1, "Service Type is required"),
  eventDate: z
    .string()
    .or(z.date())
    .transform((val) => new Date(val)),
  eventTime: z.string().optional(),
  eventAddress: z.string().min(5, "Address must be at least 5 characters"),
  amount: z.number().positive("Amount must be positive"),
  notes: z.string().optional(),
  promoCode: z.string().optional(),
});

export type BookingSchema = z.infer<typeof bookingSchema>;
