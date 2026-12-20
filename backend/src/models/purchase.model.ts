import { Schema, model, Types, InferSchemaType, HydratedDocument } from "mongoose";

export const PURCHASE_STATUS = ["pending", "completed", "failed", "refund_needed"] as const;

const purchaseSchema = new Schema(
  {
    buyer: { type: Types.ObjectId, ref: "User", required: true },
    seller: { type: Types.ObjectId, ref: "User", required: true },
    book: { type: Types.ObjectId, ref: "Book", required: true },
    amount: { type: Number, required: true }, // in rupees
    status: { type: String, enum: PURCHASE_STATUS, default: "pending" },
    pidx: { type: String, unique: true, sparse: true }, // Khalti's payment id
    transactionId: { type: String },
    paidAt: { type: Date },
    // A copy of the book at the time of buying
    bookSnapshot: {
      title: String,
      author: String,
      image: String,
      condition: String,
      category: String,
    },
  },
  { timestamps: true }
);

purchaseSchema.index({ buyer: 1, createdAt: -1 });

purchaseSchema.set("toJSON", {
  transform: (_doc, ret: Record<string, unknown>) => {
    delete ret.__v;
    return ret;
  },
});

export type Purchase = InferSchemaType<typeof purchaseSchema>;
export type PurchaseDoc = HydratedDocument<Purchase>;
export const PurchaseModel = model("Purchase", purchaseSchema);
