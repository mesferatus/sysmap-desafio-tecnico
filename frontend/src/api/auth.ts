import { request } from "@/api/client";
import type { User } from "@/api/types";

export interface AuthResponse {
  token: string;
  user: User;
}

interface BackendAuthResponse extends User {
  token: string;
}

function withXpDefaults(user: BackendAuthResponse | User): User {
  return {
    ...user,
    xpToNextLevel: user.xpToNextLevel ?? 50,
  };
}

export const authApi = {
  login: (email: string, password: string) =>
    request<BackendAuthResponse>("/auth/sign-in", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }).then((response) => ({
      token: response.token,
      user: withXpDefaults(response),
    })),
  register: (data: { name: string; cpf: string; email: string; password: string }) =>
    request<{ message: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};
