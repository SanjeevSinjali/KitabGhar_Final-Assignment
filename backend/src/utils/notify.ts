import { Types } from "mongoose";
import { NotificationModel, NotificationType } from "../models/notification.model";

// Create a notification. If it fails, log it but never break the main action
// (a sale must still go through even if its notification can't be saved).
export async function notify(
  user: Types.ObjectId | string,
  type: NotificationType,
  title: string,
  message: string,
  link = ""
) {
  try {
    await NotificationModel.create({ user, type, title, message, link });
  } catch (err) {
    console.error("Notification failed:", err);
  }
}
