import { Schema, model } from "mongoose";

export const FAQ_GROUPS = ["Buying", "Selling", "Payments", "Account"] as const;

const slideSchema = new Schema(
  { pre: String, accent: String, sub: String, cta: String, link: String },
  { _id: false }
);
const faqSchema = new Schema({
  group: { type: String, enum: FAQ_GROUPS, required: true },
  q: { type: String, required: true },
  a: { type: String, required: true },
});

// There is only ONE settings document for the whole site (key = "main")
const settingsSchema = new Schema(
  {
    key: { type: String, default: "main", unique: true },
    seo: {
      title: String,
      description: String,
      keywords: String,
      shareImage: String,
    },
    hero: [slideSchema],
    deal: { title: String, text: String, maxPrice: Number },
    faq: [faqSchema],
    supportEmail: String,
  },
  { timestamps: true }
);

settingsSchema.set("toJSON", {
  transform: (_doc, ret: Record<string, unknown>) => {
    delete ret.__v;
    delete ret.key;
    return ret;
  },
});

export const SettingsModel = model("Settings", settingsSchema);

// The starting content, taken from the design
export const DEFAULT_SETTINGS = {
  key: "main",
  seo: {
    title: "KitabGhar – Buy and sell second-hand books in Nepal",
    description: "Pre-loved books from readers across Nepal, for much less than new. Listing is free and buyers pay safely with Khalti.",
    keywords: "second-hand books Nepal, used books Kathmandu, textbooks, sell books, Khalti",
    shareImage: "",
  },
  hero: [
    { pre: "Give every book a", accent: "second chapter.", sub: "Pre-loved books from readers across Nepal, for much less than new.", cta: "Browse books", link: "/browse" },
    { pre: "Turn your shelf into", accent: "cash.", sub: "Listing is free and takes about two minutes. Buyers pay through Khalti.", cta: "Sell a book", link: "/sell" },
    { pre: "Textbooks for", accent: "less.", sub: "Textbooks and exam guides from students who just finished with them.", cta: "Shop textbooks", link: "/browse?category=Academic" },
  ],
  deal: { title: "Under Rs. 500", text: "Great reads that cost less.", maxPrice: 500 },
  faq: [
    { group: "Buying", q: "How do I buy a book?", a: "Open the book, press “Buy now with Khalti”, and pay in the Khalti window. The book is marked as sold as soon as the payment goes through." },
    { group: "Buying", q: "What if someone buys it before me?", a: "Only one person can pay for a book. If it sells while you are looking, the page shows “Sold” and the buy button is turned off, so you are never charged." },
    { group: "Buying", q: "How do I get the book?", a: "After paying, you and the seller get a notification. Agree on a public place to meet and check the book before you leave." },
    { group: "Selling", q: "How do I list a book?", a: "Press “Sell a book”, add a cover photo, the title, author, condition and price. It takes about two minutes and is free." },
    { group: "Selling", q: "How do I choose the condition?", a: "Like New: no marks. Good: light wear or a few notes. Fair: visible wear, but every page is there." },
    { group: "Selling", q: "Can I change or remove my listing?", a: "Yes. Go to My listings and press Edit or Remove, as long as the book has not been sold." },
    { group: "Payments", q: "How do payments work?", a: "All payments go through Khalti. KitabGhar never sees your Khalti PIN or password." },
    { group: "Payments", q: "My payment failed. Was I charged?", a: "No. If a payment fails, no money leaves your Khalti wallet. You can try again from the same page." },
    { group: "Account", q: "I forgot my password.", a: "On the Log in page, choose “Forgot password?”. We email you a 6-digit code that works for 10 minutes." },
  ],
  supportEmail: "support@kitabghar.com",
};

// Get the settings; create them from the defaults the very first time
export async function getSettings() {
  return (await SettingsModel.findOne({ key: "main" })) ?? (await SettingsModel.create(DEFAULT_SETTINGS));
}
