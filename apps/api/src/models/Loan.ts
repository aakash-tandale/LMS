import mongoose, { Schema, type Types } from "mongoose";
import { LoanStatus } from "../constants/enums.js";

export interface ILoan {
  borrower: Types.ObjectId;
  application: Types.ObjectId;
  status: LoanStatus;
  principal: number;
  tenureDays: number;
  interestRatePa: number;
  interestAmount: number;
  totalRepayment: number;
  totalPaid: number;
  outstandingBalance: number;
  sanction?: { by: Types.ObjectId; at: Date; notes?: string };
  rejection?: { by: Types.ObjectId; at: Date; reason: string };
  disbursement?: { by: Types.ObjectId; at: Date; reference?: string };
  closedAt?: Date;
}

const loanSchema = new Schema<ILoan>(
  {
    borrower: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    application: { type: Schema.Types.ObjectId, ref: "Application", required: true, unique: true },
    status: { type: String, enum: Object.values(LoanStatus), required: true, index: true },
    principal: { type: Number, required: true },
    tenureDays: { type: Number, required: true },
    interestRatePa: { type: Number, required: true },
    interestAmount: { type: Number, required: true },
    totalRepayment: { type: Number, required: true },
    totalPaid: { type: Number, default: 0 },
    outstandingBalance: { type: Number, required: true },
    sanction: { by: { type: Schema.Types.ObjectId, ref: "User" }, at: Date, notes: String },
    rejection: { by: { type: Schema.Types.ObjectId, ref: "User" }, at: Date, reason: String },
    disbursement: { by: { type: Schema.Types.ObjectId, ref: "User" }, at: Date, reference: String },
    closedAt: Date
  },
  { timestamps: true }
);

loanSchema.index({ status: 1, createdAt: -1 });

export const LoanModel = mongoose.model<ILoan>("Loan", loanSchema);
