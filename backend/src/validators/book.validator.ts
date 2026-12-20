import { z } from "zod";
import { CATEGORIES, CONDITIONS } from "../constants/books";

// Sell form (also used for Edit listing)
export const createBookSchema = z.object({
  title: z.string().trim().min(2, "Enter the book title.").max(120, "Title is too long."),
  author: z.string().trim().min(2, "Enter the author's name.").max(80, "Author name is too long."),
  category: z.enum(CATEGORIES, { message: "Choose a category." }),
  condition: z.enum(CONDITIONS, { message: "Choose the condition." }),
  // Forms send numbers as text, so "coerce" turns "950" into 950
  price: z.coerce
    .number({ message: "Enter a price." })
    .int("Use whole rupees, no paisa.")
    .min(1, "Price must be at least Rs. 1.")
    .max(100000, "Price can't be more than Rs. 1,00,000."),
  description: z.string().trim().max(500, "Keep it under 500 characters.").optional().default(""),
});

// Edit listing: every field is optional (only send what changed)
export const updateBookSchema = createBookSchema.partial();

// Browse page options, from the address bar: /books?q=clean&category=Academic&maxPrice=500&sort=price_asc&page=2
export const listBooksSchema = z.object({
  q: z.string().trim().max(80).optional(),
  category: z.enum(CATEGORIES).optional(),
  condition: z.enum(CONDITIONS).optional(),
  maxPrice: z.coerce.number().int().positive().optional(),
  sort: z.enum(["newest", "price_asc", "price_desc"]).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
});
