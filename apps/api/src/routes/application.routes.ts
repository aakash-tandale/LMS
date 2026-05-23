import { Router } from "express";
import { Role } from "../constants/enums.js";
import {
  getMyApplicationController,
  personalDetailsController,
  submitLoanController,
  uploadSalarySlipController
} from "../controllers/application.controller.js";
import { loanConfigDto, personalDetailsDto } from "../dto/application.dto.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { salarySlipUpload } from "../middleware/upload.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const applicationRoutes = Router();

applicationRoutes.use(authenticate, authorize(Role.Borrower));
applicationRoutes.get("/me", asyncHandler(getMyApplicationController));
applicationRoutes.put("/personal-details", validateBody(personalDetailsDto), asyncHandler(personalDetailsController));
applicationRoutes.post("/salary-slip", salarySlipUpload.single("salarySlip"), asyncHandler(uploadSalarySlipController));
applicationRoutes.post("/submit", validateBody(loanConfigDto), asyncHandler(submitLoanController));
