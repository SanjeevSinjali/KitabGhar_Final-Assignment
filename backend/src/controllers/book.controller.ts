import { RequestHandler } from "express";
import fs from "fs/promises";
import path from "path";
import { BookModel } from "../models/book.model";
import { UserModel } from "../models/user.model";
import { AppError } from "../utils/AppError";
import { validate } from "../utils/validate";
import { UPLOADS_DIR } from "../middleware/upload";
import { notify } from "../utils/notify";
import { createBookSchema, updateBookSchema, listBooksSchema } from "../validators/book.validator";

// Only these seller details are ever shown publicly (never the email)
const SELLER_PUBLIC = "name avatar createdAt";

const NOT_FOUND = "This book doesn't exist or was removed.";

// Turn "c++ (2nd)" into a safe search pattern
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Delete an uploaded photo from disk (ignore if it's already gone)
async function removeImage(imagePath?: string | null) {
  if (!imagePath || !imagePath.startsWith("/uploads/")) return;
  await fs.unlink(path.join(UPLOADS_DIR, imagePath.replace("/uploads/", ""))).catch(() => {});
}

const imagePathOf = (file: Express.Multer.File) => `/uploads/books/${file.filename}`;

// Can this user change this book?
function canEdit(user: Express.Request["user"], sellerId: unknown) {
  return !!user && (String(sellerId) === String(user._id) || user.role === "admin");
}

// GET /api/v1/books?q=&category=&condition=&maxPrice=&sort=&page=&limit=
export const listBooks: RequestHandler = async (req, res) => {
  const o = validate(listBooksSchema, req.query);

  const filter: Record<string, any> = { status: "active" };
  if (o.q) {
    const rx = new RegExp(escapeRegex(o.q), "i");
    filter.$or = [{ title: rx }, { author: rx }];
  }
  if (o.category) filter.category = o.category;
  if (o.condition) filter.condition = o.condition;
  if (o.maxPrice) filter.price = { $lte: o.maxPrice };

  const sort = { newest: "-createdAt", price_asc: "price", price_desc: "-price" }[o.sort];

  const [books, total] = await Promise.all([
    BookModel.find(filter)
      .sort(sort)
      .skip((o.page - 1) * o.limit)
      .limit(o.limit)
      .populate("seller", SELLER_PUBLIC),
    BookModel.countDocuments(filter),
  ]);

  res.json({ books, total, page: o.page, pages: Math.max(1, Math.ceil(total / o.limit)) });
};

// GET /api/v1/books/:id
export const getBook: RequestHandler = async (req, res) => {
  const book = await BookModel.findById(req.params.id).populate("seller", SELLER_PUBLIC);
  if (!book) throw new AppError(404, NOT_FOUND);

  // "More in Academic" row: 4 other active books in the same category
  const related = await BookModel.find({ _id: { $ne: book._id }, category: book.category, status: "active" })
    .sort("-createdAt")
    .limit(4)
    .populate("seller", SELLER_PUBLIC);

  res.json({ book, related });
};

// GET /api/v1/books/mine   (My listings)
export const myBooks: RequestHandler = async (req, res) => {
  const books = await BookModel.find({ seller: req.user!._id }).sort("-createdAt");
  res.json({ books });
};

// POST /api/v1/books   (Sell a book; form with a photo called "image")
export const createBook: RequestHandler = async (req, res) => {
  if (!req.file) {
    throw new AppError(400, "Please fix the highlighted fields.", { image: "Add a photo of the cover." });
  }
  try {
    const data = validate(createBookSchema, req.body);
    const book = await BookModel.create({ ...data, image: imagePathOf(req.file), seller: req.user!._id });
    await notify(req.user!._id, "book_listed", "Listing published", `You listed “${book.title}” for Rs. ${book.price}.`, "/my-listings");
    res.status(201).json({ book });
  } catch (err) {
    await removeImage(imagePathOf(req.file)); // don't keep photos of failed listings
    throw err;
  }
};

// PATCH /api/v1/books/:id   (Edit listing; photo optional)
export const updateBook: RequestHandler = async (req, res) => {
  const newImage = req.file ? imagePathOf(req.file) : null;
  try {
    const book = await BookModel.findById(req.params.id);
    if (!book) throw new AppError(404, NOT_FOUND);
    if (!canEdit(req.user, book.seller)) throw new AppError(403, "You can only edit your own listings.");
    if (book.status === "sold") throw new AppError(400, "Sold books can't be edited.");

    const data = validate(updateBookSchema, req.body) as Record<string, unknown>;
    // Only change the fields that were actually sent
    for (const key of Object.keys(data)) {
      if (key in req.body) book.set(key, data[key]);
    }

    const oldImage = book.image;
    if (newImage) book.image = newImage;
    await book.save();
    if (newImage) await removeImage(oldImage);

    res.json({ book });
  } catch (err) {
    await removeImage(newImage);
    throw err;
  }
};

// DELETE /api/v1/books/:id
export const deleteBook: RequestHandler = async (req, res) => {
  const book = await BookModel.findById(req.params.id);
  if (!book) throw new AppError(404, NOT_FOUND);
  if (!canEdit(req.user, book.seller)) throw new AppError(403, "You can only delete your own listings.");
  if (book.status === "sold") throw new AppError(400, "Sold books stay in your history and can't be deleted.");

  await book.deleteOne();
  await removeImage(book.image);
  res.json({ message: "Listing deleted." });
};

// GET /api/v1/sellers/:id   (public seller page)
export const sellerProfile: RequestHandler = async (req, res) => {
  const seller = await UserModel.findById(req.params.id).select(SELLER_PUBLIC);
  if (!seller) throw new AppError(404, "This seller doesn't exist.");

  const [books, soldCount] = await Promise.all([
    BookModel.find({ seller: seller._id }).populate("seller", SELLER_PUBLIC).sort("-createdAt"),
    BookModel.countDocuments({ seller: seller._id, status: "sold" }),
  ]);

  res.json({ seller, books, soldCount });
};
