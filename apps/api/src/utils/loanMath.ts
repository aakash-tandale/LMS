import { INTEREST_RATE_PA } from "../constants/enums.js";

export function calculateSimpleInterest(principal: number, tenureDays: number) {
  return Math.round((principal * INTEREST_RATE_PA * tenureDays) / (365 * 100));
}

export function calculateRepayment(principal: number, tenureDays: number) {
  const interestAmount = calculateSimpleInterest(principal, tenureDays);
  return {
    interestRatePa: INTEREST_RATE_PA,
    interestAmount,
    totalRepayment: principal + interestAmount
  };
}
