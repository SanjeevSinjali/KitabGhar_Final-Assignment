import { RequestHandler } from "express";
import { isValidObjectId } from "mongoose";
import { NotificationModel } from "../models/notification.model";
import { AppError } from "../utils/AppError";

// GET /api/v1/notifications   (latest 50 + unread count for the bell)
export const myNotifications: RequestHandler = async (req, res) => {
  const [notifications, unread] = await Promise.all([
    NotificationModel.find({ user: req.user!._id }).sort("-createdAt").limit(50),
    NotificationModel.countDocuments({ user: req.user!._id, read: false }),
  ]);
  res.json({ notifications, unread });
};

// PATCH /api/v1/notifications/:id/read
export const markRead: RequestHandler = async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new AppError(400, "Invalid id.");
  await NotificationModel.updateOne({ _id: req.params.id, user: req.user!._id }, { read: true });
  res.json({ message: "Marked as read." });
};

// PATCH /api/v1/notifications/read-all   ("Mark all as read")
export const markAllRead: RequestHandler = async (req, res) => {
  await NotificationModel.updateMany({ user: req.user!._id, read: false }, { read: true });
  res.json({ message: "All caught up." });
};
