import { z } from "zod";

export const registerDto = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(72)
});

export const loginDto = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});
