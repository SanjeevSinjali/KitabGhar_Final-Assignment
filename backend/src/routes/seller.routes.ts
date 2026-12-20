import { Router } from "express";
import { sellerProfile } from "../controllers/book.controller";

const router = Router();
router.get("/:id", sellerProfile);
export default router;
