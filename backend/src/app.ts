import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import authRoutes from "./routes/auth.routes";
import bookRoutes from "./routes/book.routes";
import sellerRoutes from "./routes/seller.routes";
import wishlistRoutes from "./routes/wishlist.routes";
import purchaseRoutes from "./routes/purchase.routes";
import notificationRoutes from "./routes/notification.routes";
import adminRoutes from "./routes/admin.routes";
import settingsRoutes from "./routes/settings.routes";
import { notFound, errorHandler } from "./middleware/errorHandler";
import { UPLOADS_DIR } from "./middleware/upload";

const app = express();

// Hosts like Render sit behind a proxy; this lets us see each visitor's real IP
app.set("trust proxy", 1);

// Security headers. "cross-origin" lets the frontend show our images.
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

// Only our frontend may call this API, with cookies
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:3000", credentials: true }));

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

// Uploaded photos: http://localhost:5000/uploads/books/xxxx.jpg
app.use("/uploads", express.static(UPLOADS_DIR, { maxAge: "7d" }));

app.get("/", (_req, res) => {
  res.json({ message: "KitabGhar API is running" });
});

// Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/books", bookRoutes);
app.use("/api/v1/sellers", sellerRoutes);
app.use("/api/v1/wishlist", wishlistRoutes);
app.use("/api/v1/purchases", purchaseRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/settings", settingsRoutes);
app.use("/api/v1/admin", adminRoutes);

// These two must stay LAST
app.use(notFound);
app.use(errorHandler);

export default app;
