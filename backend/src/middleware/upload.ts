import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { AppError } from "../utils/AppError";

// backend/uploads/books  (works both in development and after building)
export const UPLOADS_DIR = path.join(__dirname, "..", "..", "uploads");

function storageFor(folder: string) {
  const dir = path.join(UPLOADS_DIR, folder);
  fs.mkdirSync(dir, { recursive: true });
  return multer.diskStorage({
    destination: dir,
    // Random file name, so two "cover.jpg" files never overwrite each other
    filename: (_req, file, cb) => cb(null, crypto.randomUUID() + path.extname(file.originalname).toLowerCase()),
  });
}

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

function imageUpload(folder: string) {
  return multer({
    storage: storageFor(folder),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
    fileFilter: (_req, file, cb) => {
      if (ALLOWED.includes(file.mimetype)) cb(null, true);
      else cb(new AppError(400, "Please upload a JPG, PNG or WebP image.", { image: "Please upload a JPG, PNG or WebP image." }));
    },
  });
}

export const uploadBookImage = imageUpload("books").single("image");
export const uploadAvatar = imageUpload("avatars").single("avatar");
