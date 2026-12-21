import path from "path";
import type { RequestHandler } from "express";
import { UPLOADS_DIR } from "../middleware/upload";

// POST /api/v1/admin/settings/share-image  (admin uploads the social share picture)
export const uploadShareImage: RequestHandler = async (req, res) => {
  if (!req.file) {
    res.status(400).json({ message: "Choose an image.", errors: { image: "Choose an image." } });
    return;
  }
  const rel = path.relative(UPLOADS_DIR, req.file.path).split(path.sep).join("/");
  res.status(201).json({ url: `/uploads/${rel}` });
};
