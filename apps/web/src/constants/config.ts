export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export const roleLabels = {
  admin: "Admin",
  sales: "Sales",
  sanction: "Sanction",
  disbursement: "Disbursement",
  collection: "Collection",
  borrower: "Borrower"
} as const;

export const demoCredentials = [
  ["Admin", "admin@lms.test"],
  ["Sales", "sales@lms.test"],
  ["Sanction", "sanction@lms.test"],
  ["Disbursement", "disbursement@lms.test"],
  ["Collection", "collection@lms.test"],
  ["Borrower", "borrower@lms.test"]
] as const;
