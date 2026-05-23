import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";
import { Role } from "../constants/enums.js";
import { UserModel } from "../models/User.js";
import { AppError } from "../utils/AppError.js";

function signToken(user: { id: string; role: Role; email: string; name: string }) {
  const options: SignOptions = { expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"] };
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email, name: user.name },
    env.JWT_SECRET,
    options
  );
}

export async function registerBorrower(input: { name: string; email: string; password: string }) {
  const existing = await UserModel.findOne({ email: input.email.toLowerCase() });
  if (existing) throw new AppError(409, "Email is already registered");

  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await UserModel.create({
    name: input.name,
    email: input.email,
    passwordHash,
    role: Role.Borrower
  });

  return {
    token: signToken({ id: user.id, role: user.role, email: user.email, name: user.name }),
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  };
}

export async function login(input: { email: string; password: string }) {
  const user = await UserModel.findOne({ email: input.email.toLowerCase() }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new AppError(401, "Invalid email or password");
  }
  if (!user.isActive) throw new AppError(403, "Account is inactive");

  return {
    token: signToken({ id: user.id, role: user.role, email: user.email, name: user.name }),
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  };
}
