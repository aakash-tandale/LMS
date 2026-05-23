import { LoanStatus, Role } from "../constants/enums.js";
import { LoanModel } from "../models/Loan.js";
import { PaymentModel } from "../models/Payment.js";
import { UserModel } from "../models/User.js";
import { AppError } from "../utils/AppError.js";

const moduleStatusMap = {
  sanction: LoanStatus.Applied,
  disbursement: LoanStatus.Sanctioned,
  collection: LoanStatus.Disbursed
} as const;

export async function getSalesLeads() {
  const borrowers = await UserModel.find({ role: Role.Borrower }).select("name email createdAt");
  const loans = await LoanModel.find({ borrower: { $in: borrowers.map((b) => b._id) } }).select("borrower");
  const appliedBorrowers = new Set(loans.map((loan) => loan.borrower.toString()));
  return borrowers.filter((borrower) => !appliedBorrowers.has(borrower.id));
}

export async function listLoansForModule(module: "sanction" | "disbursement" | "collection" | "all") {
  const query = module === "all" ? {} : { status: moduleStatusMap[module] };
  return LoanModel.find(query)
    .populate("borrower", "name email")
    .populate("application")
    .sort({ createdAt: -1 });
}

export async function sanctionLoan(loanId: string, actorId: string, notes?: string) {
  const loan = await LoanModel.findById(loanId);
  if (!loan) throw new AppError(404, "Loan not found");
  if (loan.status !== LoanStatus.Applied) throw new AppError(409, "Only applied loans can be sanctioned");
  loan.status = LoanStatus.Sanctioned;
  loan.sanction = { by: actorId as never, at: new Date(), notes };
  await loan.save();
  return loan;
}

export async function rejectLoan(loanId: string, actorId: string, reason: string) {
  const loan = await LoanModel.findById(loanId);
  if (!loan) throw new AppError(404, "Loan not found");
  if (loan.status !== LoanStatus.Applied) throw new AppError(409, "Only applied loans can be rejected");
  loan.status = LoanStatus.Rejected;
  loan.rejection = { by: actorId as never, at: new Date(), reason };
  await loan.save();
  return loan;
}

export async function disburseLoan(loanId: string, actorId: string, reference?: string) {
  const loan = await LoanModel.findById(loanId);
  if (!loan) throw new AppError(404, "Loan not found");
  if (loan.status !== LoanStatus.Sanctioned) throw new AppError(409, "Only sanctioned loans can be disbursed");
  loan.status = LoanStatus.Disbursed;
  loan.disbursement = { by: actorId as never, at: new Date(), reference };
  await loan.save();
  return loan;
}

export async function recordPayment(
  loanId: string,
  actorId: string,
  input: { utrNumber: string; amount: number; paidAt: Date }
) {
  const loan = await LoanModel.findById(loanId);
  if (!loan) throw new AppError(404, "Loan not found");
  if (loan.status !== LoanStatus.Disbursed) throw new AppError(409, "Payments can be recorded only for disbursed loans");
  if (input.amount > loan.outstandingBalance) {
    throw new AppError(422, "Payment amount cannot exceed outstanding balance");
  }

  const existing = await PaymentModel.findOne({ utrNumber: input.utrNumber });
  if (existing) throw new AppError(409, "UTR number already exists");

  const payment = await PaymentModel.create({
    loan: loan._id,
    borrower: loan.borrower,
    utrNumber: input.utrNumber,
    amount: input.amount,
    paidAt: input.paidAt,
    recordedBy: actorId
  });

  loan.totalPaid += input.amount;
  loan.outstandingBalance = Math.max(0, loan.totalRepayment - loan.totalPaid);
  if (loan.outstandingBalance === 0) {
    loan.status = LoanStatus.Closed;
    loan.closedAt = new Date();
  }
  await loan.save();
  return { payment, loan };
}

export async function getLoanPayments(loanId: string) {
  return PaymentModel.find({ loan: loanId }).sort({ paidAt: -1 });
}
