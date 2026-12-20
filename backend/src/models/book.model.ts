import { Schema, model, InferSchemaType, HydratedDocument, Types } from "mongoose";
import { CATEGORIES, CONDITIONS, BOOK_STATUS } from "../constants/books";

const bookSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    author: { type: String, required: true, trim: true, maxlength: 80 },
    category: { type: String, enum: CATEGORIES, required: true },
    condition: { type: String, enum: CONDITIONS, required: true },
    price: { type: Number, required: true, min: 1, max: 100000 },
    description: { type: String, trim: true, maxlength: 500, default: "" },
    image: { type: String, required: true }, // cover photo address
    seller: { type: Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: BOOK_STATUS, default: "active" },
    soldAt: { type: Date },
  },
  { timestamps: true }
);

// Makes searching by title or author fast
bookSchema.index({ title: "text", author: "text" });
// Makes "newest active books" and "my listings" fast
bookSchema.index({ status: 1, createdAt: -1 });
bookSchema.index({ seller: 1, createdAt: -1 });

bookSchema.set("toJSON", {
  transform: (_doc, ret: Record<string, unknown>) => {
    delete ret.__v;
    return ret;
  },
});

export type Book = InferSchemaType<typeof bookSchema>;
export type BookDoc = HydratedDocument<Book>;
export const BookModel = model("Book", bookSchema);
