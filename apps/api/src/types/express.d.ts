import type { Role } from "../constants/enums.js";

declare global {
  namespace Express {
    interface User {
      id: string;
      role: Role;
      email: string;
      name: string;
    }

    interface Request {
      auth?: User;
    }
  }
}

export {};
