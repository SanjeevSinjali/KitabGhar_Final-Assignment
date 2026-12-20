import { Router } from "express";
import { myNotifications, markRead, markAllRead } from "../controllers/notification.controller";
import { protect } from "../middleware/auth";

const router = Router();

router.use(protect);

router.get("/", myNotifications);
router.patch("/read-all", markAllRead);
router.patch("/:id/read", markRead);

export default router;
