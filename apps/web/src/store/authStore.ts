"use client";

import { create } from "zustand";
import { api } from "@/lib/api";
import type { User } from "@/types/domain";

type AuthState = {
  user: User | null;
  token: string | null;
  hydrated: boolean;
  setSession: (token: string, user: User) => void;
  logout: () => void;
  hydrate: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  hydrated: false,
  setSession: (token, user) => {
    localStorage.setItem("lms_token", token);
    set({ token, user, hydrated: true });
  },
  logout: () => {
    localStorage.removeItem("lms_token");
    set({ token: null, user: null, hydrated: true });
  },
  hydrate: async () => {
    const token = localStorage.getItem("lms_token");
    if (!token) return set({ hydrated: true });
    if (get().user) return set({ hydrated: true, token });
    try {
      const { data } = await api.get<{ user: User }>("/auth/me");
      set({ token, user: data.user, hydrated: true });
    } catch {
      localStorage.removeItem("lms_token");
      set({ token: null, user: null, hydrated: true });
    }
  }
}));
