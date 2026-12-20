import jwt from "jsonwebtoken";
import { Response } from "express";

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET is missing in .env");
  return s;
}
const days = () => Number(process.env.JWT_EXPIRES_DAYS || 7);
const isProd = () => process.env.NODE_ENV === "production";

// Make a login token for this user
export function signToken(userId: string) {
  return jwt.sign({ id: userId }, secret(), { expiresIn: days() * 24 * 60 * 60 });
}

// Check a token and get the user id back
export function verifyToken(token: string) {
  return jwt.verify(token, secret()) as { id: string };
}

// Store the token in a cookie the browser's JavaScript can't read (protects against XSS)
export function setAuthCookie(res: Response, token: string, remember = true) {
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd(),
    path: "/",
    // "Remember me" off → cookie is deleted when the browser closes
    maxAge: remember ? days() * 24 * 60 * 60 * 1000 : undefined,
  });
}

export function clearAuthCookie(res: Response) {
  res.clearCookie("token", { httpOnly: true, sameSite: "lax", secure: isProd(), path: "/" });
}
