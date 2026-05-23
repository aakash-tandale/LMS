import type { Request, Response } from "express";
import { login, registerBorrower } from "../services/auth.service.js";

export async function registerController(req: Request, res: Response) {
  const result = await registerBorrower(req.body);
  res.status(201).json(result);
}

export async function loginController(req: Request, res: Response) {
  const result = await login(req.body);
  res.json(result);
}

export async function meController(req: Request, res: Response) {
  res.json({ user: req.auth });
}
