import { EmploymentMode, MAX_AGE, MIN_AGE, MIN_SALARY } from "../constants/enums.js";

export type BreInput = {
  pan: string;
  dateOfBirth: Date;
  monthlySalary: number;
  employmentMode: EmploymentMode;
};

export function getAge(dateOfBirth: Date, today = new Date()) {
  let age = today.getFullYear() - dateOfBirth.getFullYear();
  const monthDelta = today.getMonth() - dateOfBirth.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < dateOfBirth.getDate())) age -= 1;
  return age;
}

export function runEligibility(input: BreInput) {
  const failures: Array<{ rule: string; message: string }> = [];
  const age = getAge(input.dateOfBirth);
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

  if (age < MIN_AGE || age > MAX_AGE) {
    failures.push({ rule: "Age", message: `Applicant age must be between ${MIN_AGE} and ${MAX_AGE}` });
  }
  if (input.monthlySalary < MIN_SALARY) {
    failures.push({ rule: "Salary", message: `Monthly salary must be at least INR ${MIN_SALARY}` });
  }
  if (!panRegex.test(input.pan)) {
    failures.push({ rule: "PAN", message: "PAN must match format ABCDE1234F" });
  }
  if (input.employmentMode === EmploymentMode.Unemployed) {
    failures.push({ rule: "Employment", message: "Applicant cannot be unemployed" });
  }

  return { passed: failures.length === 0, failures, age };
}
