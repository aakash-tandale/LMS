import { z } from "zod";

export const rejectLoanDto = z.object({
  reason: z.string().min(5).max(500)
});

export const sanctionLoanDto = z.object({
  notes: z.string().max(500).optional()
});

export const disburseLoanDto = z.object({
  reference: z.string().max(80).optional()
});

export const paymentDto = z.object({
  utrNumber: z.string().trim().toUpperCase().min(6).max(40).regex(/^[A-Z0-9-]+$/, "UTR can contain letters, numbers, and hyphen only"),
  amount: z.coerce.number().positive(),
  paidAt: z.coerce.date()
});
