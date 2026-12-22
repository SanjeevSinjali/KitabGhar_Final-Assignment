/**
 * Adds the 10 sample books (with covers) from the old KitabGhar project.
 * Safe to run again: skips any book whose title the seller already has.
 *
 * Run from the backend folder:  npx tsx src/scripts/seedBooks.ts
 */
import "dotenv/config";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import * as bookMod from "../models/book.model";
import * as userMod from "../models/user.model";
import { UPLOADS_DIR } from "../middleware/upload";

const Book: any = (bookMod as any).BookModel ?? (bookMod as any).default ?? mongoose.model("Book");
const User: any = (userMod as any).UserModel ?? (userMod as any).default ?? mongoose.model("User");

const EXAMPLE = "example@gmail.com";
const SANJEEV = "magarsanjeev535@gmail.com";

const BOOKS = [
  { seller: EXAMPLE, file: "clean-code.jpg", title: "Clean Code", author: "Robert C. Martin", category: "Academic", condition: "Good", price: 900, description: "A handbook of agile software craftsmanship. A few pencil notes in chapter 3, otherwise clean." },
  { seller: EXAMPLE, file: "introduction-to-algorithms.jpg", title: "Introduction to Algorithms", author: "Cormen, Leiserson, Rivest, Stein", category: "Academic", condition: "Like New", price: 1400, description: "The classic CLRS textbook, second edition. No highlights, spine in great shape." },
  { seller: SANJEEV, file: "computer-networking.jpg", title: "Computer Networking: A Top-Down Approach", author: "James F. Kurose & Keith W. Ross", category: "Academic", condition: "Good", price: 850, description: "Used for one semester. Some highlighting in the first chapters." },
  { seller: EXAMPLE, file: "design-patterns.jpg", title: "Design Patterns", author: "Gamma, Helm, Johnson, Vlissides", category: "Academic", condition: "Fair", price: 650, description: "The Gang of Four book. Cover has some wear, all pages complete." },
  { seller: SANJEEV, file: "pragmatic-programmer.jpg", title: "The Pragmatic Programmer", author: "Andrew Hunt & David Thomas", category: "Academic", condition: "Good", price: 800, description: "Practical advice for developers. Light wear on the corners." },
  { seller: EXAMPLE, file: "database-system-concepts.jpg", title: "Database System Concepts", author: "Silberschatz, Korth, Sudarshan", category: "Academic", condition: "Fair", price: 750, description: "Good for DBMS courses. Notes in pencil on some pages." },
  { seller: SANJEEV, file: "operating-system-concepts.jpg", title: "Operating System Concepts", author: "Silberschatz, Galvin, Gagne", category: "Academic", condition: "Good", price: 700, description: "The dinosaur book, tenth edition. Clean pages." },
  { seller: SANJEEV, file: "artificial-intelligence.jpg", title: "Artificial Intelligence", author: "Anderson Coen", category: "Academic", condition: "Like New", price: 500, description: "A beginner-friendly guide to AI and its uses in business. Read once." },
  { seller: SANJEEV, file: "you-dont-know-js-yet.jpg", title: "You Don’t Know JS Yet", author: "Kyle Simpson", category: "Academic", condition: "Like New", price: 450, description: "Get Started edition. Perfect for learning modern JavaScript." },
  { seller: EXAMPLE, file: "code-complete.jpg", title: "Code Complete", author: "Steve McConnell", category: "Academic", condition: "Like New", price: 950, description: "Second edition. A practical handbook of software construction." },
];

async function main() {
  await mongoose.connect(process.env.MONGODB_URI as string);
  const from = path.join(__dirname, "seed-covers");
  const to = path.join(UPLOADS_DIR, "books");
  fs.mkdirSync(to, { recursive: true });

  let added = 0;
  for (const b of BOOKS) {
    const seller = await User.findOne({ email: b.seller });
    if (!seller) {
      console.log(`⚠️  Skipped "${b.title}": no account for ${b.seller}`);
      continue;
    }
    if (await Book.findOne({ title: b.title, seller: seller._id })) {
      console.log(`•  Already there: "${b.title}"`);
      continue;
    }
    const name = `seed-${b.file}`;
    fs.copyFileSync(path.join(from, b.file), path.join(to, name));
    const { seller: _s, file: _f, ...data } = b;
    await Book.create({ ...data, image: `/uploads/books/${name}`, seller: seller._id, status: "active" });
    console.log(`✅ Added "${b.title}" for ${seller.name}`);
    added++;
  }
  console.log(`\nDone. ${added} book(s) added.`);
  await mongoose.disconnect();
}

main().catch(async (e) => {
  console.error("❌", e.message);
  await mongoose.disconnect();
  process.exit(1);
});
