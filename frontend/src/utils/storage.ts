import type { User } from "@/api/types";

const TOKEN_KEY = "fitmeet:token";
const USER_KEY = "fitmeet:user";
const PREFS_KEY = "fitmeet:preferences";
const PREFS_MODAL_USERS_KEY = "fitmeet:preferences-modal-users";

function parse<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export const storage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  getUser: () => parse<User>(localStorage.getItem(USER_KEY)),
  setUser: (user: User) => localStorage.setItem(USER_KEY, JSON.stringify(user)),
  getPreferences: () => parse<string[]>(localStorage.getItem(PREFS_KEY)),
  setPreferences: (preferences: string[]) =>
    localStorage.setItem(PREFS_KEY, JSON.stringify(preferences)),
  hasSeenPreferencesModal: (userId: string) =>
    (parse<string[]>(localStorage.getItem(PREFS_MODAL_USERS_KEY)) ?? []).includes(userId),
  markPreferencesModalSeen: (userId: string) => {
    const current = parse<string[]>(localStorage.getItem(PREFS_MODAL_USERS_KEY)) ?? [];
    if (!current.includes(userId)) {
      localStorage.setItem(PREFS_MODAL_USERS_KEY, JSON.stringify([...current, userId]));
    }
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(PREFS_KEY);
    sessionStorage.removeItem("fitmeet:skipped-prefs");
  },
};
