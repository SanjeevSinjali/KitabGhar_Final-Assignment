import { Schema, model, InferSchemaType, HydratedDocument } from "mongoose";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Hidden by default; empty for Google accounts
    password: { type: String, select: false },
    avatar: { type: String, default: "" },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    provider: { type: String, enum: ["local", "google"], default: "local" },

    // Forgot password / change password (all hidden by default)
    resetCodeHash: { type: String, select: false },   // the 6-digit code, scrambled
    resetCodeExpires: { type: Date, select: false },  // 10 minutes after sending
    resetAttempts: { type: Number, default: 0, select: false }, // wrong tries
  },
  { timestamps: true }
);

// Never send private fields to the frontend
userSchema.set("toJSON", {
  transform: (_doc, ret: Record<string, unknown>) => {
    delete ret.password;
    delete ret.resetCodeHash;
    delete ret.resetCodeExpires;
    delete ret.resetAttempts;
    delete ret.__v;
    return ret;
  },
});

export type User = InferSchemaType<typeof userSchema>;
export type UserDoc = HydratedDocument<User>;
export const UserModel = model("User", userSchema);
