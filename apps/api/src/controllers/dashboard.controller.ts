import type { Request, Response } from "express";
import { Role } from "../constants/enums.js";
import {
  disburseLoan,
  getLoanPayments,
  getSalesLeads,
  listLoansForModule,
  recordPayment,
  rejectLoan,
  sanctionLoan
} from "../services/loan.service.js";
import { AppError } from "../utils/AppError.js";

export async function dashboardSummaryController(_req: Request, res: Response) {
  const [leads, sanction, disbursement, collection, all] = await Promise.all([
    getSalesLeads(),
    listLoansForModule("sanction"),
    listLoansForModule("disbursement"),
    listLoansForModule("collection"),
    listLoansForModule("all")
  ]);
  res.json({
    counts: {
      leads: leads.length,
      applied: sanction.length,
      sanctioned: disbursement.length,
      disbursed: collection.length,
      totalLoans: all.length
    }
  });
}

export async function salesLeadsController(_req: Request, res: Response) {
  res.json({ leads: await getSalesLeads() });
}

export async function loansByModuleController(req: Request, res: Response) {
  const module = req.params.module;
  if (module !== "sanction" && module !== "disbursement" && module !== "collection") {
    throw new AppError(404, "Dashboard module not found");
  }
  if (req.auth!.role !== Role.Admin && req.auth!.role !== module) {
    throw new AppError(403, "You do not have access to this module");
  }
  res.json({ loans: await listLoansForModule(module) });
}

export async function allLoansController(_req: Request, res: Response) {
  res.json({ loans: await listLoansForModule("all") });
}

export async function sanctionController(req: Request, res: Response) {
  res.json({ loan: await sanctionLoan(getLoanId(req), req.auth!.id, req.body.notes) });
}

export async function rejectController(req: Request, res: Response) {
  res.json({ loan: await rejectLoan(getLoanId(req), req.auth!.id, req.body.reason) });
}

export async function disburseController(req: Request, res: Response) {
  res.json({ loan: await disburseLoan(getLoanId(req), req.auth!.id, req.body.reference) });
}

export async function recordPaymentController(req: Request, res: Response) {
  const result = await recordPayment(getLoanId(req), req.auth!.id, req.body);
  res.status(result.loan.status === "closed" ? 201 : 200).json(result);
}

export async function paymentsController(req: Request, res: Response) {
  res.json({ payments: await getLoanPayments(getLoanId(req)) });
}

export function dashboardModulesForRole(role: Role) {
  if (role === Role.Admin) return ["sales", "sanction", "disbursement", "collection"];
  if ([Role.Sales, Role.Sanction, Role.Disbursement, Role.Collection].includes(role)) return [role];
  return [];
}

function getLoanId(req: Request) {
  const loanId = req.params.loanId;
  if (!loanId || Array.isArray(loanId)) throw new AppError(400, "Loan id is required");
  return loanId;
}
