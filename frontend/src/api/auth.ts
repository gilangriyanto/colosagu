import { api } from "@/lib/api";
import type { ApiItem, User } from "@/lib/types";

export async function loginRequest(email: string, password: string) {
  const response = await api.post<ApiItem<{ token: string; user: User }>>("/auth/login", { email, password });
  return response.data.data;
}

export async function fetchMe(): Promise<User> {
  return (await api.get<ApiItem<User>>("/auth/me")).data.data;
}

export async function logoutRequest(): Promise<void> {
  await api.post("/auth/logout");
}

export async function changePasswordRequest(payload: {
  current_password: string;
  password: string;
  password_confirmation: string;
}): Promise<void> {
  await api.put("/auth/password", payload);
}
