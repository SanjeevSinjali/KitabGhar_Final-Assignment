import { z } from "zod";

const email = z.string().trim().toLowerCase().email("Enter a valid email.");
const code = z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code.");
const newPassword = z.string().min(6, "Use at least 6 characters.").max(100, "Password is too long.");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(60, "Name is too long."),
  email: z.string().trim().toLowerCase().email("Your Email is Incorrect"),
  password: newPassword,
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
  remember: z.boolean().optional(),
});

// Forgot password, step 1: "send me a code"
export const forgotSchema = z.object({ email });

// Forgot password, step 2: "is this code right?"
export const verifyCodeSchema = z.object({ email, code });

// Forgot password, step 3: "set my new password"
export const resetSchema = z
  .object({ email, code, password: newPassword, confirmPassword: z.string() })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords don't match.",
    path: ["confirmPassword"],
  });
