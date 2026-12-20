import { Router } from "express";
import { stats, listUsers, createUser, setRole, deleteUser, listAllBooks, announce } from "../controllers/admin.controller";
import { updateSettings } from "../controllers/settings.controller";
import { uploadShareImage } from "../controllers/siteImage.controller";
import { uploadBookImage } from "../middleware/upload";
import { protect, adminOnly } from "../middleware/auth";

const router = Router();

// Every admin route: must be logged in AND an admin
router.use(protect, adminOnly);

router.get("/stats", stats);
router.get("/users", listUsers);
router.post("/users", createUser);
router.patch("/users/:id/role", setRole);
router.delete("/users/:id", deleteUser);
router.get("/books", listAllBooks);
router.post("/announcements", announce);
router.put("/settings", updateSettings);
router.post("/settings/share-image", uploadBookImage, uploadShareImage);

export default router;
