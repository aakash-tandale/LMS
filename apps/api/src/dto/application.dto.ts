import { z } from "zod";
import {
  EmploymentMode,
  MAX_LOAN_AMOUNT,
  MAX_TENURE_DAYS,
  MIN_LOAN_AMOUNT,
  MIN_TENURE_DAYS
} from "../constants/enums.js";

export const personalDetailsDto = z.object({
  fullName: z.string().min(2).max(100),
  pan: z.string().trim().toUpperCase(),
  dateOfBirth: z.coerce.date(),
  monthlySalary: z.coerce.number().int().positive(),
  employmentMode: z.nativeEnum(EmploymentMode)
});

export const loanConfigDto = z.object({
  amount: z.coerce.number().int().min(MIN_LOAN_AMOUNT).max(MAX_LOAN_AMOUNT),
  tenureDays: z.coerce.number().int().min(MIN_TENURE_DAYS).max(MAX_TENURE_DAYS)
});
