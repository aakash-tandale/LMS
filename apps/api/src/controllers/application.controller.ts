import type { Request, Response } from "express";
import {
  attachSalarySlip,
  getBorrowerApplication,
  savePersonalDetails,
  submitLoanApplication
} from "../services/application.service.js";

export async function getMyApplicationController(req: Request, res: Response) {
  const result = await getBorrowerApplication(req.auth!.id);
  res.json(result);
}

export async function personalDetailsController(req: Request, res: Response) {
  const application = await savePersonalDetails(req.auth!.id, req.body);
  res.json({ application });
}

export async function uploadSalarySlipController(req: Request, res: Response) {
  const application = await attachSalarySlip(req.auth!.id, req.file);
  res.json({ application });
}

export async function submitLoanController(req: Request, res: Response) {
  const result = await submitLoanApplication(req.auth!.id, req.body);
  res.status(201).json(result);
}
