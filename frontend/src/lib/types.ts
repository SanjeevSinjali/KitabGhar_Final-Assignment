// Same lists as the backend (backend/src/constants/books.ts)
export const CATEGORIES = ["Fiction", "Academic", "Non-Fiction", "Self-Help", "Biography", "Children's", "Comics", "Other"] as const;
export const CONDITIONS = ["Like New", "Good", "Fair"] as const;
export type Category = (typeof CATEGORIES)[number];
export type Condition = (typeof CONDITIONS)[number];

export type User = {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  role: "user" | "admin";
  provider: "local" | "google";
  createdAt: string;
};

// What the public can see about a seller (never the email)
export type Seller = { _id: string; name: string; avatar: string; createdAt: string };

export type Book = {
  _id: string;
  title: string;
  author: string;
  category: Category;
  condition: Condition;
  price: number;
  description: string;
  image: string;
  seller: Seller;
  status: "active" | "sold";
  createdAt: string;
  soldAt?: string;
};

export type Purchase = {
  _id: string;
  book: string;
  amount: number;
  status: "pending" | "completed" | "failed" | "refund_needed";
  paidAt?: string;
  createdAt: string;
  bookSnapshot: { title: string; author: string; image: string; condition: Condition; category: Category };
};

export type Notification = {
  _id: string;
  type: "payment_completed" | "book_sold" | "wishlist_add" | "book_listed" | "profile_update" | "refund_needed" | "announcement";
  title: string;
  message: string;
  link: string;
  read: boolean;
  createdAt: string;
};

export type Settings = {
  seo: { title: string; description: string; keywords: string; shareImage: string };
  hero: { pre: string; accent: string; sub: string; cta: string; link: string }[];
  deal: { title: string; text: string; maxPrice: number };
  faq: { _id: string; group: "Buying" | "Selling" | "Payments" | "Account"; q: string; a: string }[];
  supportEmail: string;
};
