import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError.js";

export function notFound(req: Request, _res: Response, next: NextFunction) {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ message: err.message, details: err.details });
  }

  if (typeof err === "object" && err && "code" in err && err.code === 11000) {
    return res.status(409).json({ message: "Duplicate value", details: err });
  }

  console.error(err);
  return res.status(500).json({ message: "Internal server error" });
}
