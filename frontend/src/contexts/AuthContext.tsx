import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router";

import { authApi } from "@/api/auth";
import type { User } from "@/api/types";
import { AuthContext, type AuthContextType } from "@/contexts/auth-context-value";
import { onlyDigits } from "@/utils/cpf";
import { storage } from "@/utils/storage";

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(() => storage.getUser());

  async function login(email: string, password: string) {
    const response = await authApi.login(email, password);
    storage.setToken(response.token);
    storage.setUser(response.user);
    setUser(response.user);
    navigate("/", { replace: true });
  }

  async function register(data: { name: string; cpf: string; email: string; password: string }) {
    await authApi.register({ ...data, cpf: onlyDigits(data.cpf) });
    navigate("/login", { replace: true });
  }

  function logout() {
    storage.clear();
    setUser(null);
    navigate("/login", { replace: true });
  }

  function updateUser(nextUser: User) {
    storage.setUser(nextUser);
    setUser(nextUser);
  }

  const value: AuthContextType = {
    user,
    isAuthenticated: Boolean(storage.getToken() && user),
    login,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
