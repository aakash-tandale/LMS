import path from "node:path";
import multer from "multer";
import { MAX_UPLOAD_BYTES } from "../constants/enums.js";
import { AppError } from "../utils/AppError.js";

const allowedMimeTypes = new Set(["application/pdf", "image/jpeg", "image/png"]);

const storage = multer.diskStorage({
  destination: "src/uploads",
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  }
});

export const salarySlipUpload = multer({
  storage,
  limits: { fileSize: MAX_UPLOAD_BYTES },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      cb(new AppError(422, "Salary slip must be a PDF, JPG, or PNG"));
      return;
    }
    cb(null, true);
  }
});
