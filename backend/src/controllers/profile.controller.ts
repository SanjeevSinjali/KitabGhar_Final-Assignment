import { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import fs from "fs/promises";
import path from "path";
import { z } from "zod";
import { UserModel } from "../models/user.model";
import { AppError } from "../utils/AppError";
import { validate } from "../utils/validate";
import { notify } from "../utils/notify";
import { sendCodeEmail } from "../utils/mailer";
import { makeCode, hashCode, CODE_MINUTES } from "../utils/resetCode";
import { UPLOADS_DIR } from "../middleware/upload";
import { checkCode } from "./password.controller";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(60, "Name is too long.").optional(),
});

const changePasswordSchema = z
  .object({
    code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code."),
    password: z.string().min(6, "Use at least 6 characters.").max(100, "Password is too long."),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, { message: "Passwords don't match.", path: ["confirmPassword"] });

async function removeAvatarFile(avatar?: string | null) {
  if (!avatar || !avatar.startsWith("/uploads/")) return; // Google photos are links, not our files
  await fs.unlink(path.join(UPLOADS_DIR, avatar.replace("/uploads/", ""))).catch(() => {});
}

// PATCH /api/v1/auth/profile   (form: name, and optional photo called "avatar")
export const updateProfile: RequestHandler = async (req, res) => {
  const newAvatar = req.file ? `/uploads/avatars/${req.file.filename}` : null;
  try {
    const { name } = validate(profileSchema, req.body);
    const user = req.user!;
    const changed: string[] = [];

    if (name && name !== user.name) {
      user.name = name;
      changed.push("name");
    }
    const oldAvatar = user.avatar;
    if (newAvatar) {
      user.avatar = newAvatar;
      changed.push("photo");
    }
    if (changed.length === 0) {
      res.json({ user, message: "Nothing to change." });
      return;
    }

    await user.save();
    if (newAvatar) await removeAvatarFile(oldAvatar);
    await notify(user._id, "profile_update", "Profile updated", `You updated your ${changed.join(" and ")}.`, "/profile");

    res.json({ user, message: "Saved." });
  } catch (err) {
    await removeAvatarFile(newAvatar);
    throw err;
  }
};

// POST /api/v1/auth/change-password/request-code   ("Send code" button)
export const requestPasswordCode: RequestHandler = async (req, res) => {
  const user = req.user!;
  const code = makeCode();
  await UserModel.updateOne(
    { _id: user._id },
    { $set: { resetCodeHash: hashCode(code), resetCodeExpires: new Date(Date.now() + CODE_MINUTES * 60 * 1000), resetAttempts: 0 } }
  );
  try {
    await sendCodeEmail(user.email, user.name, code, "change");
  } catch (err) {
    console.error("Email failed:", err);
    throw new AppError(500, "We couldn't send the email right now. Please try again in a minute.");
  }
  res.json({ message: `We sent a code to ${user.email}. It works for ${CODE_MINUTES} minutes.` });
};

// PATCH /api/v1/auth/change-password   { code, password, confirmPassword }
export const changePassword: RequestHandler = async (req, res) => {
  const data = validate(changePasswordSchema, req.body);
  const user = await checkCode(req.user!.email, data.code);

  await UserModel.updateOne(
    { _id: user._id },
    {
      $set: { password: await bcrypt.hash(data.password, 10), resetAttempts: 0 },
      $unset: { resetCodeHash: 1, resetCodeExpires: 1 },
    }
  );
  res.json({ message: "Password updated." });
};
