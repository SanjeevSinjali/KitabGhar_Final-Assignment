import { ErrorRequestHandler, RequestHandler } from "express";
import { MulterError } from "multer";
import { AppError } from "../utils/AppError";

// When someone calls an address that doesn't exist
export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({ message: `Not found: ${req.method} ${req.originalUrl}` });
};

// Turns any error into a clean JSON reply
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.status).json({ message: err.message, errors: err.errors });
    return;
  }
  if (err instanceof MulterError) {
    const msg = err.code === "LIMIT_FILE_SIZE" ? "That photo is too big. Use one under 5 MB." : "Upload failed. Please try another photo.";
    res.status(400).json({ message: msg, errors: { [err.field || "image"]: msg } });
    return;
  }
  if (err?.code === 11000) {
    res.status(409).json({ message: "That already exists." });
    return;
  }
  if (err?.name === "CastError") {
    res.status(400).json({ message: "Invalid id." });
    return;
  }
  console.error(err);
  res.status(500).json({ message: "Something went wrong. Please try again." });
};
