import jwt from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { Role } from "../constants/enums.js";
import { UserModel } from "../models/User.js";
import { AppError } from "../utils/AppError.js";

type TokenPayload = { sub: string; role: Role; email: string; name: string };

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return next(new AppError(401, "Authentication required"));
  }

  try {
    const token = header.slice("Bearer ".length);
    const payload = jwt.verify(token, env.JWT_SECRET) as TokenPayload;
    const user = await UserModel.findById(payload.sub);
    if (!user || !user.isActive) return next(new AppError(401, "User is inactive or missing"));
    req.auth = { id: user.id, role: user.role, email: user.email, name: user.name };
    return next();
  } catch {
    return next(new AppError(401, "Invalid or expired token"));
  }
}

export function authorize(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) return next(new AppError(401, "Authentication required"));
    if (!roles.includes(req.auth.role)) return next(new AppError(403, "You do not have access to this resource"));
    return next();
  };
}
