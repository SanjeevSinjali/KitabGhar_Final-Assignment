import { Router } from "express";
import { register, login, logout, me } from "../controllers/auth.controller";
import { googleLogin } from "../controllers/google.controller";
import { forgotPassword, verifyResetCode, resetPassword } from "../controllers/password.controller";
import { protect } from "../middleware/auth";
import { uploadAvatar } from "../middleware/upload";
import { updateProfile, requestPasswordCode, changePassword } from "../controllers/profile.controller";
import { authLimiter, emailLimiter, codeLimiter } from "../middleware/rateLimit";

const router = Router();

// Accounts
router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/google", authLimiter, googleLogin);
router.post("/logout", logout);
router.get("/me", protect, me);

// Forgot password (3 steps)
router.post("/forgot-password", emailLimiter, forgotPassword);
router.post("/verify-reset-code", codeLimiter, verifyResetCode);
router.post("/reset-password", codeLimiter, resetPassword);

// Account settings (logged in)
router.patch("/profile", protect, uploadAvatar, updateProfile);
router.post("/change-password/request-code", protect, emailLimiter, requestPasswordCode);
router.patch("/change-password", protect, codeLimiter, changePassword);

export default router;
