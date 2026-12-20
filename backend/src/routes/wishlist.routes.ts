import { Router } from "express";
import { getWishlist, getWishlistIds, addToWishlist, removeFromWishlist } from "../controllers/wishlist.controller";
import { protect } from "../middleware/auth";

const router = Router();

// Everything here needs a logged-in user
router.use(protect);

router.get("/", getWishlist);
router.get("/ids", getWishlistIds);
router.post("/:bookId", addToWishlist);
router.delete("/:bookId", removeFromWishlist);

export default router;
