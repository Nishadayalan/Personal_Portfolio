import { z } from "zod";

/** Shared by the contact form (client) and /api/contact (server). */
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please tell me your name.").max(80, "That name is a bit long (80 max)."),
  email: z.email("That email doesn't look right.").max(160),
  message: z
    .string()
    .trim()
    .min(10, "A few more words, please (10+ characters).")
    .max(4000, "That's a long letter! Please keep it under 4000 characters."),
  /** honeypot: humans never fill it; the route silently drops letters where it's set */
  website: z.string().max(200).optional().default(""),
  /** ms timestamp when the form was rendered (bots submit instantly) */
  t: z.number().int().positive(),
});

export type ContactInput = z.infer<typeof contactSchema>;
