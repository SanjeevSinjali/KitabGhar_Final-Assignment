import { Router } from "express";
import { listBooks, getBook, myBooks, createBook, updateBook, deleteBook } from "../controllers/book.controller";
import { protect } from "../middleware/auth";
import { uploadBookImage } from "../middleware/upload";

const router = Router();

// Anyone can browse
router.get("/", listBooks);
// "/mine" must come BEFORE "/:id", or Express would think "mine" is a book id
router.get("/mine", protect, myBooks);
router.get("/:id", getBook);

// Logged-in users only
router.post("/", protect, uploadBookImage, createBook);
router.patch("/:id", protect, uploadBookImage, updateBook);
router.delete("/:id", protect, deleteBook);

export default router;
