import crypto from "crypto";

export const CODE_MINUTES = 10;   // a code works for 10 minutes
export const MAX_ATTEMPTS = 5;    // after 5 wrong tries, the code stops working

// A random 6-digit code, like "482917"
export function makeCode() {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
}

// We only store a scrambled version of the code, never the code itself
export function hashCode(code: string) {
  return crypto.createHash("sha256").update(code).digest("hex");
}

// Compare safely (the time taken doesn't leak how close a guess was)
export function codeMatches(code: string, hash: string) {
  const a = Buffer.from(hashCode(code));
  const b = Buffer.from(hash);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
