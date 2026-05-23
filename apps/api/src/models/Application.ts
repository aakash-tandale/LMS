import mongoose, { Schema, type Types } from "mongoose";
import { ApplicationStatus, EmploymentMode } from "../constants/enums.js";

export interface IApplication {
  borrower: Types.ObjectId;
  status: ApplicationStatus;
  personalDetails?: {
    fullName: string;
    pan: string;
    dateOfBirth: Date;
    monthlySalary: number;
    employmentMode: EmploymentMode;
  };
  bre?: {
    passed: boolean;
    checkedAt: Date;
    failures: Array<{ rule: string; message: string }>;
  };
  salarySlip?: {
    originalName: string;
    fileName: string;
    path: string;
    mimeType: string;
    size: number;
    uploadedAt: Date;
  };
  loanConfig?: {
    amount: number;
    tenureDays: number;
    interestRatePa: number;
    interestAmount: number;
    totalRepayment: number;
  };
  submittedAt?: Date;
}

const applicationSchema = new Schema<IApplication>(
  {
    borrower: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: { type: String, enum: Object.values(ApplicationStatus), default: ApplicationStatus.Draft },
    personalDetails: {
      fullName: String,
      pan: { type: String, uppercase: true },
      dateOfBirth: Date,
      monthlySalary: Number,
      employmentMode: { type: String, enum: Object.values(EmploymentMode) }
    },
    bre: {
      passed: Boolean,
      checkedAt: Date,
      failures: [{ rule: String, message: String }]
    },
    salarySlip: {
      originalName: String,
      fileName: String,
      path: String,
      mimeType: String,
      size: Number,
      uploadedAt: Date
    },
    loanConfig: {
      amount: Number,
      tenureDays: Number,
      interestRatePa: Number,
      interestAmount: Number,
      totalRepayment: Number
    },
    submittedAt: Date
  },
  { timestamps: true }
);

applicationSchema.index({ borrower: 1, status: 1 });

export const ApplicationModel = mongoose.model<IApplication>("Application", applicationSchema);
