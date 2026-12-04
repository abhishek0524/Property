import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Router } from "express";
import multer from "multer";
import { env } from "../config/env.js";
import { requireAuth } from "../middleware/auth.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";

fs.mkdirSync(env.uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, env.uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    cb(null, `prop_${Date.now()}_${crypto.randomBytes(4).toString("hex")}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024, files: 10 },
});

export const uploadRouter = Router();

uploadRouter.post("/images", requireAuth, upload.array("images", 10), (req, res) => {
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  if (files.length === 0) {
    sendError(res, 400, "NO_FILES", "Please attach at least one image file in field 'images'");
    return;
  }
  const urls = files.map((file) => `/uploads/${file.filename}`);
  sendSuccess(res, { urls, count: urls.length }, 201);
});
