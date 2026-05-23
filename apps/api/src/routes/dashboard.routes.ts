import { Router } from "express";
import { Role } from "../constants/enums.js";
import {
  allLoansController,
  dashboardSummaryController,
  disburseController,
  loansByModuleController,
  paymentsController,
  recordPaymentController,
  rejectController,
  salesLeadsController,
  sanctionController
} from "../controllers/dashboard.controller.js";
import { disburseLoanDto, paymentDto, rejectLoanDto, sanctionLoanDto } from "../dto/loan.dto.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const dashboardRoutes = Router();

dashboardRoutes.use(authenticate, authorize(Role.Admin, Role.Sales, Role.Sanction, Role.Disbursement, Role.Collection));
dashboardRoutes.get("/summary", authorize(Role.Admin), asyncHandler(dashboardSummaryController));
dashboardRoutes.get("/loans", authorize(Role.Admin), asyncHandler(allLoansController));
dashboardRoutes.get("/sales/leads", authorize(Role.Admin, Role.Sales), asyncHandler(salesLeadsController));
dashboardRoutes.get("/modules/:module", asyncHandler(loansByModuleController));
dashboardRoutes.post("/loans/:loanId/sanction", authorize(Role.Admin, Role.Sanction), validateBody(sanctionLoanDto), asyncHandler(sanctionController));
dashboardRoutes.post("/loans/:loanId/reject", authorize(Role.Admin, Role.Sanction), validateBody(rejectLoanDto), asyncHandler(rejectController));
dashboardRoutes.post("/loans/:loanId/disburse", authorize(Role.Admin, Role.Disbursement), validateBody(disburseLoanDto), asyncHandler(disburseController));
dashboardRoutes.post("/loans/:loanId/payments", authorize(Role.Admin, Role.Collection), validateBody(paymentDto), asyncHandler(recordPaymentController));
dashboardRoutes.get("/loans/:loanId/payments", authorize(Role.Admin, Role.Collection), asyncHandler(paymentsController));
