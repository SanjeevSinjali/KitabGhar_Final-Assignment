import { Schema, model, Types } from "mongoose";

const wishlistSchema = new Schema(
  {
    user: { type: Types.ObjectId, ref: "User", required: true },
    book: { type: Types.ObjectId, ref: "Book", required: true },
  },
  { timestamps: true }
);

// The same book can only be saved once by the same user
wishlistSchema.index({ user: 1, book: 1 }, { unique: true });
// Makes "my wishlist, newest first" fast
wishlistSchema.index({ user: 1, createdAt: -1 });

export const WishlistModel = model("Wishlist", wishlistSchema);
