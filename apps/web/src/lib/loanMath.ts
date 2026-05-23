export function calculateLoan(amount: number, tenureDays: number) {
  const interestAmount = Math.round((amount * 12 * tenureDays) / (365 * 100));
  return { interestAmount, totalRepayment: amount + interestAmount };
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}
