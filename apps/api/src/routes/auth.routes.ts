import { Router } from "express";
import { loginDto, registerDto } from "../dto/auth.dto.js";
import { authenticate } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { loginController, meController, registerController } from "../controllers/auth.controller.js";

export const authRoutes = Router();

authRoutes.post("/register", validateBody(registerDto), asyncHandler(registerController));
authRoutes.post("/login", validateBody(loginDto), asyncHandler(loginController));
authRoutes.get("/me", authenticate, asyncHandler(meController));
