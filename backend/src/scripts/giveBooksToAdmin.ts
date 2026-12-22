/** Moves every sample book (from the seed scripts) to the admin account. Run: npx tsx src/scripts/giveBooksToAdmin.ts */
import "dotenv/config";
import mongoose from "mongoose";
import * as bookMod from "../models/book.model";
import * as userMod from "../models/user.model";

const Book: any = (bookMod as any).BookModel ?? (bookMod as any).default ?? mongoose.model("Book");
const User: any = (userMod as any).UserModel ?? (userMod as any).default ?? mongoose.model("User");

async function main() {
  await mongoose.connect(process.env.MONGODB_URI as string);
  const admin = await User.findOne({ role: "admin" }).sort("createdAt");
  if (!admin) throw new Error("No admin account found.");
  const r = await Book.updateMany({ image: { $regex: "^/uploads/books/(ol-|seed-)" } }, { seller: admin._id });
  console.log(`✅ ${r.modifiedCount} sample book(s) now belong to ${admin.name} (${admin.email}).`);
  await mongoose.disconnect();
}
main().catch(async (e) => {
  console.error("❌", e.message);
  await mongoose.disconnect();
  process.exit(1);
});
