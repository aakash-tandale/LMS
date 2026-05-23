import { Types } from "mongoose";
import { ApplicationStatus, LoanStatus } from "../constants/enums.js";
import { ApplicationModel } from "../models/Application.js";
import { LoanModel } from "../models/Loan.js";
import { AppError } from "../utils/AppError.js";
import { calculateRepayment } from "../utils/loanMath.js";
import { runEligibility, type BreInput } from "./bre.service.js";

async function getOrCreateDraft(borrowerId: string) {
  const existing = await ApplicationModel.findOne({
    borrower: borrowerId,
    status: { $in: [ApplicationStatus.Draft, ApplicationStatus.BreRejected] }
  });
  if (existing) return existing;
  return ApplicationModel.create({ borrower: borrowerId, status: ApplicationStatus.Draft });
}

export async function getBorrowerApplication(borrowerId: string) {
  const application = await ApplicationModel.findOne({ borrower: borrowerId }).sort({ createdAt: -1 });
  const loan = await LoanModel.findOne({ borrower: borrowerId }).sort({ createdAt: -1 });
  return { application, loan };
}

export async function savePersonalDetails(borrowerId: string, input: BreInput & { fullName: string }) {
  const application = await getOrCreateDraft(borrowerId);
  if (application.status === ApplicationStatus.Pending || application.status === ApplicationStatus.Converted) {
    throw new AppError(409, "Submitted applications cannot be edited");
  }

  const bre = runEligibility(input);
  application.personalDetails = {
    fullName: input.fullName,
    pan: input.pan,
    dateOfBirth: input.dateOfBirth,
    monthlySalary: input.monthlySalary,
    employmentMode: input.employmentMode
  };
  application.bre = { passed: bre.passed, failures: bre.failures, checkedAt: new Date() };
  application.status = bre.passed ? ApplicationStatus.Draft : ApplicationStatus.BreRejected;
  await application.save();

  if (!bre.passed) throw new AppError(422, "Business rules rejected this application", bre.failures);
  return application;
}

export async function attachSalarySlip(borrowerId: string, file: Express.Multer.File | undefined) {
  if (!file) throw new AppError(422, "Salary slip is required");
  const application = await getOrCreateDraft(borrowerId);
  if (!application.bre?.passed) throw new AppError(409, "Complete eligible personal details before upload");

  application.salarySlip = {
    originalName: file.originalname,
    fileName: file.filename,
    path: file.path,
    mimeType: file.mimetype,
    size: file.size,
    uploadedAt: new Date()
  };
  await application.save();
  return application;
}

export async function submitLoanApplication(borrowerId: string, input: { amount: number; tenureDays: number }) {
  const application = await getOrCreateDraft(borrowerId);
  if (!application.personalDetails || !application.bre?.passed) {
    throw new AppError(409, "Eligible personal details are required before applying");
  }
  if (!application.salarySlip) throw new AppError(409, "Salary slip upload is required before applying");

  const math = calculateRepayment(input.amount, input.tenureDays);
  application.loanConfig = { amount: input.amount, tenureDays: input.tenureDays, ...math };
  application.status = ApplicationStatus.Converted;
  application.submittedAt = new Date();
  await application.save();

  const loan = await LoanModel.create({
    borrower: new Types.ObjectId(borrowerId),
    application: application._id,
    status: LoanStatus.Applied,
    principal: input.amount,
    tenureDays: input.tenureDays,
    ...math,
    totalPaid: 0,
    outstandingBalance: math.totalRepayment
  });

  return { application, loan };
}
