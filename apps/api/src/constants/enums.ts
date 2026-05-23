export enum Role {
  Admin = "admin",
  Sales = "sales",
  Sanction = "sanction",
  Disbursement = "disbursement",
  Collection = "collection",
  Borrower = "borrower"
}

export enum EmploymentMode {
  Salaried = "salaried",
  SelfEmployed = "self_employed",
  Unemployed = "unemployed"
}

export enum ApplicationStatus {
  Draft = "draft",
  BreRejected = "bre_rejected",
  Pending = "pending",
  Converted = "converted"
}

export enum LoanStatus {
  Applied = "applied",
  Rejected = "rejected",
  Sanctioned = "sanctioned",
  Disbursed = "disbursed",
  Closed = "closed"
}

export const INTEREST_RATE_PA = 12;
export const MIN_AGE = 23;
export const MAX_AGE = 50;
export const MIN_SALARY = 25000;
export const MIN_LOAN_AMOUNT = 50000;
export const MAX_LOAN_AMOUNT = 500000;
export const MIN_TENURE_DAYS = 30;
export const MAX_TENURE_DAYS = 365;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
