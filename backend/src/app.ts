import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import authRoutes from "./routes/auth.routes";
import { notFound, errorHandler } from "./middleware/errorHandler";

const app = express();

// Hosts like Render sit behind a proxy; this lets us see each visitor's real IP
app.set("trust proxy", 1);

// Security headers. "cross-origin" lets the frontend show our images.
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

// Only our frontend may call this API, with cookies
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:3000", credentials: true }));

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.get("/", (_req, res) => {
  res.json({ message: "KitabGhar API is running" });
});

// Routes
app.use("/api/v1/auth", authRoutes);

// These two must stay LAST
app.use(notFound);
app.use(errorHandler);

export default app;
