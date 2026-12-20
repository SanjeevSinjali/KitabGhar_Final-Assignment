import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(60, "Name is too long."),
  email: z.string().trim().toLowerCase().email("Your Email is Incorrect"),
  password: z.string().min(6, "Use at least 6 characters.").max(100, "Password is too long."),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email."),
  password: z.string().min(1, "Enter your password."),
  remember: z.boolean().optional(),
});
