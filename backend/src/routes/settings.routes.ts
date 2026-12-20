import { Router } from "express";
import { publicSettings } from "../controllers/settings.controller";

const router = Router();
router.get("/", publicSettings);
export default router;
