import { RequestHandler } from "express";
import { AppError } from "../utils/AppError";
import { verifyToken } from "../utils/token";
import { UserModel } from "../models/user.model";

// Only lets logged-in users through
export const protect: RequestHandler = async (req, _res, next) => {
  const token = req.cookies?.token;
  if (!token) throw new AppError(401, "Please log in first.");

  let payload: { id: string };
  try {
    payload = verifyToken(token);
  } catch {
    throw new AppError(401, "Your session has expired. Please log in again.");
  }

  const user = await UserModel.findById(payload.id);
  if (!user) throw new AppError(401, "Account not found. Please log in again.");

  req.user = user;
  next();
};

// Only lets admins through (use after protect)
export const adminOnly: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== "admin") throw new AppError(403, "Admins only.");
  next();
};
