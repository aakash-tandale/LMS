export type Role = "admin" | "sales" | "sanction" | "disbursement" | "collection" | "borrower";
export type LoanStatus = "applied" | "rejected" | "sanctioned" | "disbursed" | "closed";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

export type Loan = {
  _id: string;
  borrower: { _id: string; name: string; email: string } | string;
  status: LoanStatus;
  principal: number;
  tenureDays: number;
  interestRatePa: number;
  interestAmount: number;
  totalRepayment: number;
  totalPaid: number;
  outstandingBalance: number;
  rejection?: { reason: string };
};

export type Application = {
  _id: string;
  status: string;
  personalDetails?: {
    fullName: string;
    pan: string;
    dateOfBirth: string;
    monthlySalary: number;
    employmentMode: string;
  };
  bre?: { passed: boolean; failures: Array<{ rule: string; message: string }> };
  salarySlip?: { originalName: string };
  loanConfig?: { amount: number; tenureDays: number; totalRepayment: number; interestAmount: number };
};
