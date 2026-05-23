import axios from "axios";
import { API_URL } from "@/constants/config";

export const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("lms_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function apiErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; details?: unknown } | undefined;
    if (Array.isArray(data?.details)) return data.details.map((d) => d.message).join(", ");
    return data?.message ?? error.message;
  }
  return "Something went wrong";
}
