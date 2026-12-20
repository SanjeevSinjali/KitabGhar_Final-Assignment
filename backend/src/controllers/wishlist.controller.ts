import { RequestHandler } from "express";
import { isValidObjectId } from "mongoose";
import { WishlistModel } from "../models/wishlist.model";
import { BookModel } from "../models/book.model";
import { AppError } from "../utils/AppError";
import { notify } from "../utils/notify";

// GET /api/v1/wishlist   (the Wishlist page)
export const getWishlist: RequestHandler = async (req, res) => {
  const items = await WishlistModel.find({ user: req.user!._id })
    .sort("-createdAt")
    .populate({ path: "book", populate: { path: "seller", select: "name avatar createdAt" } });

  // Skip books that were deleted by their seller; sold books stay (shown as "Sold")
  const books = items.map((i) => i.book).filter(Boolean);
  res.json({ books });
};

// GET /api/v1/wishlist/ids   (which hearts should be filled?)
export const getWishlistIds: RequestHandler = async (req, res) => {
  const items = await WishlistModel.find({ user: req.user!._id }).select("book");
  res.json({ ids: items.map((i) => String(i.book)) });
};

// POST /api/v1/wishlist/:bookId   (save; also used for "Undo")
export const addToWishlist: RequestHandler = async (req, res) => {
  const { bookId } = req.params;
  if (!isValidObjectId(bookId)) throw new AppError(400, "Invalid id.");

  const book = await BookModel.findById(bookId);
  if (!book) throw new AppError(404, "This book doesn't exist or was removed.");
  if (String(book.seller) === String(req.user!._id)) {
    throw new AppError(400, "This is your own listing.");
  }

  // upsert = "add it if it's not there yet", so saving twice is harmless
  const result = await WishlistModel.updateOne(
    { user: req.user!._id, book: book._id },
    { $setOnInsert: { user: req.user!._id, book: book._id } },
    { upsert: true }
  );
  // Only tell the seller the first time (not when someone presses Undo later)
  if (result.upsertedCount) {
    await notify(book.seller, "wishlist_add", "Someone saved your book", `${req.user!.name} added “${book.title}” to their wishlist.`, "/my-listings");
  }
  res.status(201).json({ message: "Saved to your wishlist." });
};

// DELETE /api/v1/wishlist/:bookId   (remove)
export const removeFromWishlist: RequestHandler = async (req, res) => {
  const { bookId } = req.params;
  if (!isValidObjectId(bookId)) throw new AppError(400, "Invalid id.");
  await WishlistModel.deleteOne({ user: req.user!._id, book: bookId });
  res.json({ message: "Removed from your wishlist." });
};
