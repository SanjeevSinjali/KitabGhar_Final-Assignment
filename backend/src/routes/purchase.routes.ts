import { Router } from "express";
import { startPurchase, verifyPurchase, myPurchases } from "../controllers/purchase.controller";
import { protect } from "../middleware/auth";

const router = Router();

router.use(protect);

router.get("/mine", myPurchases);
router.post("/verify", verifyPurchase);
router.post("/:bookId/initiate", startPurchase);

export default router;
