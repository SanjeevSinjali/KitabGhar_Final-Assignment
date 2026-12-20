import { rateLimit } from "express-rate-limit";

const make = (minutes: number, limit: number, message: string) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === "test",
    message: { message },
  });

// Log in / sign up / Google: 10 tries per 15 minutes
export const authLimiter = make(15, 10, "Too many attempts. Please wait 15 minutes and try again.");
// Sending code emails: 5 per hour
export const emailLimiter = make(60, 5, "Too many code requests. Please wait an hour.");
// Checking a 6-digit code: 10 tries per 15 minutes
export const codeLimiter = make(15, 10, "Too many wrong codes. Please wait 15 minutes, then request a new code.");
