import { Schema, model, Types } from "mongoose";

export const NOTIFICATION_TYPES = [
  "payment_completed",
  "book_sold",
  "wishlist_add",
  "book_listed",
  "profile_update",
  "refund_needed",
  "announcement",
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

const notificationSchema = new Schema(
  {
    user: { type: Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    title: { type: String, required: true, maxlength: 80 },
    message: { type: String, required: true, maxlength: 300 },
    link: { type: String, default: "" }, // where clicking it goes, e.g. "/purchases"
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ user: 1, read: 1 });

notificationSchema.set("toJSON", {
  transform: (_doc, ret: Record<string, unknown>) => {
    delete ret.__v;
    return ret;
  },
});

export const NotificationModel = model("Notification", notificationSchema);
