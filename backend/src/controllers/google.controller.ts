import { RequestHandler } from "express";
import { OAuth2Client } from "google-auth-library";
import { z } from "zod";
import { UserModel } from "../models/user.model";
import { AppError } from "../utils/AppError";
import { validate } from "../utils/validate";
import { signToken, setAuthCookie } from "../utils/token";

const googleSchema = z.object({
  credential: z.string().min(10, "Missing Google credential."),
});

let client: OAuth2Client | null = null;
const getClient = () => (client ??= new OAuth2Client(process.env.GOOGLE_CLIENT_ID));

// POST /api/v1/auth/google   { credential }  (the ID token from Google's button)
export const googleLogin: RequestHandler = async (req, res) => {
  const { credential } = validate(googleSchema, req.body);
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) throw new AppError(500, "Google login isn't set up yet.");

  // Ask Google: is this token real, and was it made for OUR app?
  let payload;
  try {
    const ticket = await getClient().verifyIdToken({ idToken: credential, audience: clientId });
    payload = ticket.getPayload();
  } catch {
    throw new AppError(401, "Google sign-in failed. Please try again.");
  }
  if (!payload?.email || !payload.email_verified) {
    throw new AppError(401, "Your Google email isn't verified.");
  }

  const email = payload.email.toLowerCase();
  let user = await UserModel.findOne({ email });

  if (!user) {
    // First time: create the account
    user = await UserModel.create({
      name: (payload.name || email.split("@")[0]).slice(0, 60),
      email,
      avatar: payload.picture || "",
      provider: "google",
    });
  } else if (!user.avatar && payload.picture) {
    // Existing account: borrow the Google photo if they don't have one
    user.avatar = payload.picture;
    await user.save();
  }

  setAuthCookie(res, signToken(user.id));
  res.json({ user });
};
