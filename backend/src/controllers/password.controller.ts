import { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import { UserModel } from "../models/user.model";
import { AppError } from "../utils/AppError";
import { validate } from "../utils/validate";
import { sendCodeEmail } from "../utils/mailer";
import { makeCode, hashCode, codeMatches, CODE_MINUTES, MAX_ATTEMPTS } from "../utils/resetCode";
import { forgotSchema, verifyCodeSchema, resetSchema } from "../validators/auth.validator";

const WRONG_CODE = "That code isn't right. Try again or resend it.";

// Shared check used by step 2 and step 3
export async function checkCode(email: string, code: string) {
  const user = await UserModel.findOne({ email }).select("+resetCodeHash +resetCodeExpires +resetAttempts");

  if (!user || !user.resetCodeHash || !user.resetCodeExpires) {
    throw new AppError(400, WRONG_CODE, { code: WRONG_CODE });
  }
  if (user.resetCodeExpires.getTime() < Date.now()) {
    throw new AppError(400, "This code has expired. Please request a new one.", {
      code: "This code has expired. Please request a new one.",
    });
  }
  if ((user.resetAttempts ?? 0) >= MAX_ATTEMPTS) {
    throw new AppError(400, "Too many wrong tries. Please request a new code.", {
      code: "Too many wrong tries. Please request a new code.",
    });
  }
  if (!codeMatches(code, user.resetCodeHash)) {
    await UserModel.updateOne({ _id: user._id }, { $inc: { resetAttempts: 1 } });
    throw new AppError(400, WRONG_CODE, { code: WRONG_CODE });
  }
  return user;
}

// POST /api/v1/auth/forgot-password   { email }
export const forgotPassword: RequestHandler = async (req, res) => {
  const { email } = validate(forgotSchema, req.body);
  const user = await UserModel.findOne({ email });

  if (user) {
    const code = makeCode();
    await UserModel.updateOne(
      { _id: user._id },
      {
        $set: {
          resetCodeHash: hashCode(code),
          resetCodeExpires: new Date(Date.now() + CODE_MINUTES * 60 * 1000),
          resetAttempts: 0,
        },
      }
    );
    try {
      await sendCodeEmail(user.email, user.name, code, "reset");
    } catch (err) {
      console.error("Email failed:", err);
      throw new AppError(500, "We couldn't send the email right now. Please try again in a minute.");
    }
  }

  // Same reply whether the account exists or not, so nobody can check which emails are registered
  res.json({ message: "If an account exists for this email, we've sent a 6-digit code." });
};

// POST /api/v1/auth/verify-reset-code   { email, code }
export const verifyResetCode: RequestHandler = async (req, res) => {
  const { email, code } = validate(verifyCodeSchema, req.body);
  await checkCode(email, code);
  res.json({ message: "Code is correct." });
};

// POST /api/v1/auth/reset-password   { email, code, password, confirmPassword }
export const resetPassword: RequestHandler = async (req, res) => {
  const data = validate(resetSchema, req.body);
  const user = await checkCode(data.email, data.code);

  await UserModel.updateOne(
    { _id: user._id },
    {
      $set: { password: await bcrypt.hash(data.password, 10), resetAttempts: 0 },
      $unset: { resetCodeHash: 1, resetCodeExpires: 1 },
    }
  );

  res.json({ message: "Password updated. You can log in now." });
};
