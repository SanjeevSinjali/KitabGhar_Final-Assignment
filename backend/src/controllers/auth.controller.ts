import { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import { UserModel } from "../models/user.model";
import { AppError } from "../utils/AppError";
import { validate } from "../utils/validate";
import { signToken, setAuthCookie, clearAuthCookie } from "../utils/token";
import { registerSchema, loginSchema } from "../validators/auth.validator";

// POST /api/v1/auth/register
export const register: RequestHandler = async (req, res) => {
  const data = validate(registerSchema, req.body);

  if (await UserModel.exists({ email: data.email })) {
    throw new AppError(409, "An account with this email already exists.", {
      email: "An account with this email already exists. Try logging in.",
    });
  }

  // Never store the real password, only a scrambled (hashed) version
  const password = await bcrypt.hash(data.password, 10);
  const user = await UserModel.create({ name: data.name, email: data.email, password });

  setAuthCookie(res, signToken(user.id));
  res.status(201).json({ user });
};

// POST /api/v1/auth/login
export const login: RequestHandler = async (req, res) => {
  const data = validate(loginSchema, req.body);
  const user = await UserModel.findOne({ email: data.email }).select("+password");

  if (user && user.provider === "google" && !user.password) {
    throw new AppError(400, "This account uses Google. Please log in with Google.");
  }

  const ok = user?.password ? await bcrypt.compare(data.password, user.password) : false;
  if (!user || !ok) {
    // Same message for a wrong email or a wrong password,
    // so nobody can find out which emails have accounts
    throw new AppError(401, "Wrong email or password.", {
      password: "Wrong email or password. Try again or reset it.",
    });
  }

  setAuthCookie(res, signToken(user.id), data.remember ?? true);
  res.json({ user });
};

// POST /api/v1/auth/logout
export const logout: RequestHandler = (_req, res) => {
  clearAuthCookie(res);
  res.json({ message: "Logged out." });
};

// GET /api/v1/auth/me  (who is logged in?)
export const me: RequestHandler = (req, res) => {
  res.json({ user: req.user });
};
