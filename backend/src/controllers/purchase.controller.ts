import { RequestHandler } from "express";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { BookModel } from "../models/book.model";
import { PurchaseModel } from "../models/purchase.model";
import { AppError } from "../utils/AppError";
import { validate } from "../utils/validate";
import { initiatePayment, lookupPayment } from "../utils/khalti";
import { notify } from "../utils/notify";

const KHALTI_MIN_RUPEES = 10;

// POST /api/v1/purchases/:bookId/initiate
export const startPurchase: RequestHandler = async (req, res) => {
  const { bookId } = req.params;
  if (!isValidObjectId(bookId)) throw new AppError(400, "Invalid id.");

  const book = await BookModel.findById(bookId);
  if (!book) throw new AppError(404, "This book doesn't exist or was removed.");
  if (book.status === "sold") throw new AppError(409, "Sorry, this book was just sold to someone else.");
  if (String(book.seller) === String(req.user!._id)) throw new AppError(400, "You can't buy your own book.");
  if (book.price < KHALTI_MIN_RUPEES) throw new AppError(400, `Khalti needs at least Rs. ${KHALTI_MIN_RUPEES}.`);

  const purchase = await PurchaseModel.create({
    buyer: req.user!._id,
    seller: book.seller,
    book: book._id,
    amount: book.price,
    bookSnapshot: {
      title: book.title,
      author: book.author,
      image: book.image,
      condition: book.condition,
      category: book.category,
    },
  });

  try {
    const khalti = await initiatePayment({
      amountRupees: book.price,
      orderId: purchase.id,
      orderName: book.title,
      customer: { name: req.user!.name, email: req.user!.email },
    });
    purchase.pidx = khalti.pidx;
    await purchase.save();
    res.status(201).json({ paymentUrl: khalti.payment_url, pidx: khalti.pidx });
  } catch (err) {
    purchase.status = "failed";
    await purchase.save();
    throw err;
  }
};

const verifySchema = z.object({ pidx: z.string().min(5, "Missing payment id.") });

// POST /api/v1/purchases/verify   { pidx }   (called when Khalti sends the buyer back)
export const verifyPurchase: RequestHandler = async (req, res) => {
  const { pidx } = validate(verifySchema, req.body);

  const purchase = await PurchaseModel.findOne({ pidx });
  if (!purchase) throw new AppError(404, "We couldn't find this payment.");
  if (String(purchase.buyer) !== String(req.user!._id)) throw new AppError(403, "This isn't your payment.");

  // Already decided earlier (e.g. the page was refreshed): just return the result
  if (purchase.status !== "pending") {
    res.json({ status: purchase.status, purchase });
    return;
  }

  // Never trust the browser: ask Khalti directly
  const result = await lookupPayment(pidx);

  if (result.status === "Completed" && result.total_amount === purchase.amount * 100) {
    // Mark the book sold ONLY if it's still active. If two people paid at once,
    // only the first one wins this step.
    const sold = await BookModel.findOneAndUpdate(
      { _id: purchase.book, status: "active" },
      { status: "sold", soldAt: new Date() }
    );

    purchase.transactionId = result.transaction_id ?? undefined;
    purchase.paidAt = new Date();
    purchase.status = sold ? "completed" : "refund_needed";
    await purchase.save();
    const title = purchase.bookSnapshot?.title ?? "your book";
    if (sold) {
      await notify(purchase.buyer, "payment_completed", "Payment completed", `You paid Rs. ${purchase.amount} with Khalti for “${title}”.`, "/purchases");
      await notify(purchase.seller, "book_sold", "Your book sold", `${req.user!.name} bought your book “${title}” for Rs. ${purchase.amount}.`, "/my-listings");
    } else {
      await notify(purchase.buyer, "refund_needed", "Refund needed", `Someone bought “${title}” just before you. Your Rs. ${purchase.amount} will be refunded.`, "/purchases");
    }
  } else if (["User canceled", "Expired", "Refunded", "Partially Refunded"].includes(result.status)) {
    purchase.status = "failed";
    await purchase.save();
  }
  // "Pending" / "Initiated": leave as pending; the buyer can check again later

  res.json({ status: purchase.status, purchase });
};

// GET /api/v1/purchases/mine   (My purchases)
export const myPurchases: RequestHandler = async (req, res) => {
  const purchases = await PurchaseModel.find({
    buyer: req.user!._id,
    status: { $in: ["completed", "refund_needed"] },
  }).sort("-createdAt");
  res.json({ purchases });
};
