import { storage } from "@/utils/storage";

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

function logoutExpiredSession() {
  storage.clear();
  window.location.href = "/login";
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = storage.getToken();
  const isFormData = options.body instanceof FormData;
  const headers: HeadersInit = {
    ...(!isFormData ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers ?? {}),
  };

  let response: Response;

  try {
    response = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error("Não foi possível conectar ao servidor. Verifique se o back-end está rodando em http://localhost:3000");
  }

  if (response.status === 401) {
    logoutExpiredSession();
    throw new Error("Sua sessão expirou. Faça login novamente.");
  }

  if (response.status === 204) return undefined as T;

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: response.statusText }));
    throw new Error(error.message ?? error.error ?? "Erro desconhecido");
  }

  return response.json() as Promise<T>;
}
