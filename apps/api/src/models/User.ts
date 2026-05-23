import bcrypt from "bcrypt";
import mongoose, { type HydratedDocument, Schema } from "mongoose";
import { Role } from "../constants/enums.js";

export interface IUser {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  isActive: boolean;
}

export type UserDocument = HydratedDocument<IUser> & {
  comparePassword(password: string): Promise<boolean>;
};

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: Object.values(Role), required: true, default: Role.Borrower },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = function comparePassword(password: string) {
  return bcrypt.compare(password, this.passwordHash as string);
};

export const UserModel = mongoose.model<IUser>("User", userSchema);
