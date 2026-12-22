/**
 * Adds 10–20 real books to EACH category, with real covers from Open Library.
 * Runs on your laptop (needs internet). Takes about 3–5 minutes.
 *
 *   Add books:     npx tsx src/scripts/seedOpenLibrary.ts
 *   Remove them:   npx tsx src/scripts/seedOpenLibrary.ts --remove
 *
 * Safe to run again: it skips any title that is already on KitabGhar.
 * Only books added by this script have images named "ol-…", so --remove
 * never touches books that real users listed.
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

const UA = { "User-Agent": "KitabGhar-student-project/1.0 (final-year UI/UX project)" };

type Cat = "Fiction" | "Academic" | "Non-Fiction" | "Self-Help" | "Biography" | "Children's" | "Comics" | "Other";

// [title, author]
const CATALOG: Record<Cat, [string, string][]> = {
  Fiction: [
    ["To Kill a Mockingbird", "Harper Lee"], ["1984", "George Orwell"], ["The Great Gatsby", "F. Scott Fitzgerald"],
    ["Pride and Prejudice", "Jane Austen"], ["The Kite Runner", "Khaled Hosseini"], ["One Hundred Years of Solitude", "Gabriel García Márquez"],
    ["The Alchemist", "Paulo Coelho"], ["The Catcher in the Rye", "J.D. Salinger"], ["Brave New World", "Aldous Huxley"],
    ["The Hobbit", "J.R.R. Tolkien"], ["Animal Farm", "George Orwell"], ["Jane Eyre", "Charlotte Brontë"],
    ["The Book Thief", "Markus Zusak"], ["Life of Pi", "Yann Martel"], ["The Road", "Cormac McCarthy"],
    ["Norwegian Wood", "Haruki Murakami"], ["A Thousand Splendid Suns", "Khaled Hosseini"], ["The God of Small Things", "Arundhati Roy"],
    ["Little Women", "Louisa May Alcott"], ["Of Mice and Men", "John Steinbeck"], ["Fahrenheit 451", "Ray Bradbury"],
    ["The Midnight Library", "Matt Haig"],
  ],
  Academic: [
    ["Discrete Mathematics and Its Applications", "Kenneth Rosen"], ["Principles of Economics", "N. Gregory Mankiw"],
    ["Organic Chemistry", "Paula Yurkanis Bruice"], ["Artificial Intelligence: A Modern Approach", "Stuart Russell"],
    ["Calculus", "James Stewart"], ["Linear Algebra and Its Applications", "David C. Lay"], ["Fundamentals of Physics", "David Halliday"],
    ["Campbell Biology", "Lisa A. Urry"], ["Computer Organization and Design", "David A. Patterson"],
    ["Structure and Interpretation of Computer Programs", "Harold Abelson"], ["The C Programming Language", "Brian W. Kernighan"],
    ["Head First Java", "Kathy Sierra"], ["Python Crash Course", "Eric Matthes"], ["Eloquent JavaScript", "Marijn Haverbeke"],
    ["Refactoring", "Martin Fowler"], ["Software Engineering", "Ian Sommerville"], ["Compilers: Principles, Techniques, and Tools", "Alfred V. Aho"],
    ["Microeconomics", "Robert S. Pindyck"], ["Psychology", "David G. Myers"], ["An Introduction to Statistical Learning", "Gareth James"],
    ["Engineering Mathematics", "K.A. Stroud"], ["Data Structures and Algorithms in Java", "Robert Lafore"],
  ],
  "Non-Fiction": [
    ["Sapiens", "Yuval Noah Harari"], ["Freakonomics", "Steven Levitt"], ["Thinking, Fast and Slow", "Daniel Kahneman"],
    ["Guns, Germs, and Steel", "Jared Diamond"], ["The Selfish Gene", "Richard Dawkins"], ["A Brief History of Time", "Stephen Hawking"],
    ["Outliers", "Malcolm Gladwell"], ["The Tipping Point", "Malcolm Gladwell"], ["Homo Deus", "Yuval Noah Harari"],
    ["Factfulness", "Hans Rosling"], ["The Sixth Extinction", "Elizabeth Kolbert"], ["Quiet", "Susan Cain"],
    ["The Immortal Life of Henrietta Lacks", "Rebecca Skloot"], ["Cosmos", "Carl Sagan"], ["Into Thin Air", "Jon Krakauer"],
    ["Silent Spring", "Rachel Carson"], ["The Gene", "Siddhartha Mukherjee"], ["The Emperor of All Maladies", "Siddhartha Mukherjee"],
    ["Predictably Irrational", "Dan Ariely"], ["Nudge", "Richard H. Thaler"], ["Range", "David Epstein"], ["Why We Sleep", "Matthew Walker"],
  ],
  "Self-Help": [
    ["Atomic Habits", "James Clear"], ["The 7 Habits of Highly Effective People", "Stephen R. Covey"], ["Deep Work", "Cal Newport"],
    ["Can't Hurt Me", "David Goggins"], ["How to Win Friends and Influence People", "Dale Carnegie"], ["The Power of Now", "Eckhart Tolle"],
    ["Rich Dad Poor Dad", "Robert T. Kiyosaki"], ["Think and Grow Rich", "Napoleon Hill"], ["Mindset", "Carol S. Dweck"],
    ["Grit", "Angela Duckworth"], ["The Psychology of Money", "Morgan Housel"], ["Ikigai", "Héctor García"],
    ["Man's Search for Meaning", "Viktor E. Frankl"], ["The 5 AM Club", "Robin Sharma"], ["The Monk Who Sold His Ferrari", "Robin Sharma"],
    ["Make Your Bed", "William H. McRaven"], ["The Four Agreements", "Don Miguel Ruiz"], ["Essentialism", "Greg McKeown"],
    ["The Power of Habit", "Charles Duhigg"], ["Daring Greatly", "Brené Brown"], ["Getting Things Done", "David Allen"],
    ["So Good They Can't Ignore You", "Cal Newport"],
  ],
  Biography: [
    ["Steve Jobs", "Walter Isaacson"], ["Educated", "Tara Westover"], ["Shoe Dog", "Phil Knight"],
    ["Long Walk to Freedom", "Nelson Mandela"], ["The Diary of a Young Girl", "Anne Frank"], ["Wings of Fire", "A.P.J. Abdul Kalam"],
    ["Becoming", "Michelle Obama"], ["I Am Malala", "Malala Yousafzai"], ["Elon Musk", "Ashlee Vance"],
    ["The Story of My Experiments with Truth", "Mahatma Gandhi"], ["Born a Crime", "Trevor Noah"], ["Einstein: His Life and Universe", "Walter Isaacson"],
    ["Leonardo da Vinci", "Walter Isaacson"], ["The Autobiography of Malcolm X", "Malcolm X"], ["When Breath Becomes Air", "Paul Kalanithi"],
    ["Unbroken", "Laura Hillenbrand"], ["Into the Wild", "Jon Krakauer"], ["Open", "Andre Agassi"],
    ["A Beautiful Mind", "Sylvia Nasar"], ["Benjamin Franklin: An American Life", "Walter Isaacson"], ["The Glass Castle", "Jeannette Walls"],
    ["Total Recall", "Arnold Schwarzenegger"],
  ],
  "Children's": [
    ["Charlotte's Web", "E.B. White"], ["Matilda", "Roald Dahl"], ["The Very Hungry Caterpillar", "Eric Carle"],
    ["Harry Potter and the Philosopher's Stone", "J.K. Rowling"], ["Charlie and the Chocolate Factory", "Roald Dahl"],
    ["The Little Prince", "Antoine de Saint-Exupéry"], ["Where the Wild Things Are", "Maurice Sendak"], ["The Cat in the Hat", "Dr. Seuss"],
    ["Green Eggs and Ham", "Dr. Seuss"], ["Alice's Adventures in Wonderland", "Lewis Carroll"],
    ["The Lion, the Witch and the Wardrobe", "C.S. Lewis"], ["Wonder", "R.J. Palacio"], ["Diary of a Wimpy Kid", "Jeff Kinney"],
    ["The Gruffalo", "Julia Donaldson"], ["Goodnight Moon", "Margaret Wise Brown"], ["Peter Pan", "J.M. Barrie"],
    ["The Secret Garden", "Frances Hodgson Burnett"], ["Holes", "Louis Sachar"], ["The BFG", "Roald Dahl"],
    ["Winnie-the-Pooh", "A.A. Milne"], ["The Lightning Thief", "Rick Riordan"], ["Black Beauty", "Anna Sewell"],
  ],
  Comics: [
    ["Watchmen", "Alan Moore"], ["Maus", "Art Spiegelman"], ["Persepolis", "Marjane Satrapi"],
    ["The Dark Knight Returns", "Frank Miller"], ["Batman: Year One", "Frank Miller"], ["V for Vendetta", "Alan Moore"],
    ["The Sandman: Preludes and Nocturnes", "Neil Gaiman"], ["Saga, Volume 1", "Brian K. Vaughan"], ["Bone: Out from Boneville", "Jeff Smith"],
    ["Calvin and Hobbes", "Bill Watterson"], ["Asterix the Gaul", "René Goscinny"], ["The Secret of the Unicorn", "Hergé"],
    ["Naruto, Vol. 1", "Masashi Kishimoto"], ["One Piece, Vol. 1", "Eiichiro Oda"], ["Death Note, Vol. 1", "Tsugumi Ohba"],
    ["Attack on Titan, Vol. 1", "Hajime Isayama"], ["Fullmetal Alchemist, Vol. 1", "Hiromu Arakawa"], ["Sin City", "Frank Miller"],
    ["Blankets", "Craig Thompson"], ["Fun Home", "Alison Bechdel"], ["Ghost World", "Daniel Clowes"], ["Spider-Man: Blue", "Jeph Loeb"],
  ],
  Other: [
    ["Joy of Cooking", "Irma S. Rombauer"], ["Salt, Fat, Acid, Heat", "Samin Nosrat"], ["Lonely Planet Nepal", "Lonely Planet"],
    ["The Art of War", "Sun Tzu"], ["The Prophet", "Kahlil Gibran"], ["The Bhagavad Gita", "Eknath Easwaran"],
    ["Meditations", "Marcus Aurelius"], ["The Elements of Style", "William Strunk"], ["The Design of Everyday Things", "Don Norman"],
    ["Don't Make Me Think", "Steve Krug"], ["Steal Like an Artist", "Austin Kleon"], ["The Story of Art", "E.H. Gombrich"],
    ["Milk and Honey", "Rupi Kaur"], ["Gitanjali", "Rabindranath Tagore"], ["Word Power Made Easy", "Norman Lewis"],
    ["The Photographer's Eye", "Michael Freeman"], ["Show Your Work!", "Austin Kleon"], ["The Little Book of Hygge", "Meik Wiking"],
    ["Kitchen Confidential", "Anthony Bourdain"], ["Zen and the Art of Motorcycle Maintenance", "Robert M. Pirsig"],
    ["The Tao of Pooh", "Benjamin Hoff"], ["Ways of Seeing", "John Berger"],
  ],
};

// Price ranges in rupees, by category
const PRICE: Record<Cat, [number, number]> = {
  Fiction: [350, 950], Academic: [600, 2200], "Non-Fiction": [450, 1100], "Self-Help": [350, 900],
  Biography: [450, 1100], "Children's": [200, 650], Comics: [300, 1200], Other: [300, 1000],
};

const CONDITIONS = ["Like New", "Good", "Good", "Fair"] as const; // "Good" is most common
const COND_TEXT: Record<string, string[]> = {
  "Like New": ["Read once, no marks. Looks almost new.", "Bought new and barely opened. Spine has no creases."],
  Good: ["Light wear on the cover, pages clean and complete.", "A few soft creases on the cover. No writing inside."],
  Fair: ["Visible wear and a few pencil notes, but every page is there.", "Cover is worn at the corners. Some highlighting inside."],
};
const PLACES = ["Kathmandu", "Lalitpur", "Bhaktapur", "Pokhara", "Kirtipur"];

const rand = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = <T,>(arr: readonly T[]) => arr[rand(0, arr.length - 1)];
const shuffle = <T,>(arr: T[]) => [...arr].sort(() => Math.random() - 0.5);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function findCover(title: string, author: string): Promise<number | null> {
  const tries = [
    `title=${encodeURIComponent(title)}&author=${encodeURIComponent(author)}`,
    `title=${encodeURIComponent(title)}`,
  ];
  for (const q of tries) {
    try {
      const r = await fetch(`https://openlibrary.org/search.json?${q}&limit=5&fields=title,cover_i`, { headers: UA, signal: AbortSignal.timeout(15000) });
      if (!r.ok) continue;
      const d = (await r.json()) as { docs?: { cover_i?: number }[] };
      const hit = d.docs?.find((x) => x.cover_i);
      if (hit?.cover_i) return hit.cover_i;
    } catch {
      /* try the next query */
    }
    await sleep(300);
  }
  return null;
}

async function downloadCover(id: number, to: string): Promise<boolean> {
  try {
    const r = await fetch(`https://covers.openlibrary.org/b/id/${id}-L.jpg?default=false`, { headers: UA, signal: AbortSignal.timeout(20000) });
    if (!r.ok || !(r.headers.get("content-type") ?? "").startsWith("image/")) return false;
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 3000) return false; // a blank placeholder, not a real cover
    fs.writeFileSync(to, buf);
    return true;
  } catch {
    return false;
  }
}

async function remove() {
  const books = await Book.find({ image: { $regex: "^/uploads/books/ol-" } });
  let n = 0;
  for (const b of books) {
    if (b.status === "sold") continue; // keep anything that was really bought
    fs.rmSync(path.join(UPLOADS_DIR, b.image.replace("/uploads/", "")), { force: true });
    await Book.deleteOne({ _id: b._id });
    n++;
  }
  console.log(`🗑  Removed ${n} Open Library sample book(s).`);
}

async function add() {
  const users: { _id: unknown; name: string }[] = await User.find({ role: "admin" }, "name email");
  if (!users.length) throw new Error("No admin account yet. Run make-admin first.");
  const dir = path.join(UPLOADS_DIR, "books");
  fs.mkdirSync(dir, { recursive: true });

  let total = 0;
  for (const cat of Object.keys(CATALOG) as Cat[]) {
    const want = rand(10, 20);
    let got = 0;
    console.log(`\n📚 ${cat}: aiming for ${want}`);
    for (const [title, author] of shuffle(CATALOG[cat])) {
      if (got >= want) break;
      if (await Book.exists({ title })) {
        console.log(`   •  already on KitabGhar: ${title}`);
        continue;
      }
      const cover = await findCover(title, author);
      if (!cover) {
        console.log(`   –  no cover found: ${title}`);
        continue;
      }
      const file = `ol-${cover}.jpg`;
      if (!(await downloadCover(cover, path.join(dir, file)))) {
        console.log(`   –  cover download failed: ${title}`);
        continue;
      }
      const condition = pick(CONDITIONS);
      const [lo, hi] = PRICE[cat];
      await Book.create({
        title,
        author,
        category: cat,
        condition,
        price: Math.round(rand(lo, hi) / 10) * 10,
        description: `${pick(COND_TEXT[condition])} Pick-up in ${pick(PLACES)}, or we can meet halfway.`,
        image: `/uploads/books/${file}`,
        seller: pick(users)._id,
        status: "active",
      });
      got++;
      total++;
      console.log(`   ✅ ${title}`);
      await sleep(250); // be polite to Open Library
    }
    console.log(`   → ${got} added in ${cat}`);
  }
  console.log(`\n🎉 Done. ${total} book(s) added with real covers.`);
}

async function main() {
  await mongoose.connect(process.env.MONGODB_URI as string);
  if (process.argv.includes("--remove")) await remove();
  else await add();
  await mongoose.disconnect();
}

main().catch(async (e) => {
  console.error("❌", e.message);
  await mongoose.disconnect();
  process.exit(1);
});
