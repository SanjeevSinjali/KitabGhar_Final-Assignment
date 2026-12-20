import { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { UserModel } from "../models/user.model";
import { BookModel } from "../models/book.model";
import { PurchaseModel } from "../models/purchase.model";
import { WishlistModel } from "../models/wishlist.model";
import { NotificationModel } from "../models/notification.model";
import { AppError } from "../utils/AppError";
import { validate } from "../utils/validate";

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const listSchema = z.object({
  q: z.string().trim().max(80).optional(),
  status: z.enum(["active", "sold"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// GET /api/v1/admin/stats   (Overview tab)
export const stats: RequestHandler = async (_req, res) => {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [users, newUsers, activeBooks, soldBooks, salesAgg, recentSales] = await Promise.all([
    UserModel.countDocuments(),
    UserModel.countDocuments({ createdAt: { $gte: weekAgo } }),
    BookModel.countDocuments({ status: "active" }),
    BookModel.countDocuments({ status: "sold" }),
    PurchaseModel.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: null, count: { $sum: 1 }, revenue: { $sum: "$amount" } } },
    ]),
    PurchaseModel.find({ status: "completed" })
      .sort("-paidAt")
      .limit(5)
      .populate("buyer", "name")
      .populate("seller", "name"),
  ]);
  res.json({
    users,
    newUsers,
    activeBooks,
    soldBooks,
    sales: salesAgg[0]?.count ?? 0,
    revenue: salesAgg[0]?.revenue ?? 0,
    recentSales,
  });
};

// GET /api/v1/admin/users?q=&page=
export const listUsers: RequestHandler = async (req, res) => {
  const o = validate(listSchema, req.query);
  const filter: Record<string, any> = {};
  if (o.q) {
    const rx = new RegExp(escapeRegex(o.q), "i");
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const [users, total] = await Promise.all([
    UserModel.find(filter).sort("-createdAt").skip((o.page - 1) * o.limit).limit(o.limit),
    UserModel.countDocuments(filter),
  ]);
  res.json({ users, total, page: o.page, pages: Math.max(1, Math.ceil(total / o.limit)) });
};

const createUserSchema = z.object({
  name: z.string().trim().min(2, "Enter the full name.").max(60),
  email: z.string().trim().toLowerCase().email("Enter a valid email."),
  password: z.string().min(6, "Use at least 6 characters.").max(100),
  role: z.enum(["user", "admin"]).default("user"),
});

// POST /api/v1/admin/users   ("+ Add user" form)
export const createUser: RequestHandler = async (req, res) => {
  const data = validate(createUserSchema, req.body);
  if (await UserModel.exists({ email: data.email })) {
    throw new AppError(409, "This email already has an account.", { email: "This email already has an account." });
  }
  const user = await UserModel.create({ ...data, password: await bcrypt.hash(data.password, 10) });
  res.status(201).json({ user, message: "User created." });
};

// PATCH /api/v1/admin/users/:id/role   { role }
export const setRole: RequestHandler = async (req, res) => {
  const { role } = validate(z.object({ role: z.enum(["user", "admin"]) }), req.body);
  if (!isValidObjectId(req.params.id)) throw new AppError(400, "Invalid id.");
  if (String(req.params.id) === String(req.user!._id)) throw new AppError(400, "You can't change your own role.");
  const user = await UserModel.findByIdAndUpdate(req.params.id, { role }, { returnDocument: "after" });
  if (!user) throw new AppError(404, "User not found.");
  res.json({ user, message: `Role changed to ${role}.` });
};

// DELETE /api/v1/admin/users/:id   ("Remove")
export const deleteUser: RequestHandler = async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new AppError(400, "Invalid id.");
  if (String(req.params.id) === String(req.user!._id)) throw new AppError(400, "You can't remove your own account.");
  const user = await UserModel.findById(req.params.id);
  if (!user) throw new AppError(404, "User not found.");

  // Remove their unsold listings and personal data. Sold books and purchases stay for records.
  const activeBooks = await BookModel.find({ seller: user._id, status: "active" }).select("_id");
  const bookIds = activeBooks.map((b) => b._id);
  await Promise.all([
    BookModel.deleteMany({ _id: { $in: bookIds } }),
    WishlistModel.deleteMany({ $or: [{ user: user._id }, { book: { $in: bookIds } }] }),
    NotificationModel.deleteMany({ user: user._id }),
  ]);
  await user.deleteOne();
  res.json({ message: "User removed." });
};

// GET /api/v1/admin/books?q=&status=&page=   (Books tab; admins see seller emails)
export const listAllBooks: RequestHandler = async (req, res) => {
  const o = validate(listSchema, req.query);
  const filter: Record<string, any> = {};
  if (o.status) filter.status = o.status;
  if (o.q) {
    const rx = new RegExp(escapeRegex(o.q), "i");
    filter.$or = [{ title: rx }, { author: rx }];
  }
  const [books, total] = await Promise.all([
    BookModel.find(filter).sort("-createdAt").skip((o.page - 1) * o.limit).limit(o.limit).populate("seller", "name email"),
    BookModel.countDocuments(filter),
  ]);
  res.json({ books, total, page: o.page, pages: Math.max(1, Math.ceil(total / o.limit)) });
};

// POST /api/v1/admin/announcements   { title, message }  (to every user)
export const announce: RequestHandler = async (req, res) => {
  const data = validate(
    z.object({
      title: z.string().trim().min(3, "Add a short title.").max(80),
      message: z.string().trim().min(5, "Write the message.").max(300),
    }),
    req.body
  );
  const users = await UserModel.find().select("_id");
  await NotificationModel.insertMany(
    users.map((u) => ({ user: u._id, type: "announcement", title: data.title, message: data.message }))
  );
  res.status(201).json({ message: `Sent to ${users.length} users.` });
};
