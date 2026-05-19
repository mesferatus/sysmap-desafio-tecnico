import { request } from "@/api/client";
import type { User } from "@/api/types";

export interface UpdateMePayload {
  name: string;
  email: string;
  password?: string;
  avatar?: File | null;
  preferences: string[];
}

interface BackendPreference {
  typeId: string;
  typeName?: string;
  typeDescription?: string;
}

export const usersApi = {
  me: () => request<User>("/user").then((user) => ({ ...user, xpToNextLevel: user.xpToNextLevel ?? 50 })),
  getPreferences: () =>
    request<BackendPreference[]>("/user/preferences").then((preferences) =>
      preferences.map((preference) => preference.typeId).filter(Boolean),
    ),
  updateMe: async (payload: UpdateMePayload) => {
    let avatarUrl: string | undefined;

    if (payload.avatar) {
      const avatarData = new FormData();
      avatarData.set("avatar", payload.avatar);
      const response = await request<{ avatar: string }>("/user/avatar", {
        method: "PUT",
        body: avatarData,
      });
      avatarUrl = response.avatar;
    }

    const user = await request<User>("/user/update", {
      method: "PUT",
      body: JSON.stringify({
        name: payload.name,
        email: payload.email,
        ...(payload.password ? { password: payload.password } : {}),
      }),
    });

    await usersApi.preferences(payload.preferences);

    return { ...user, avatar: avatarUrl ?? user.avatar, xpToNextLevel: user.xpToNextLevel ?? 50 };
  },
  deleteMe: () => request<void>("/user/deactivate", { method: "DELETE" }),
  preferences: (activityTypeIds: string[]) =>
    request<void>("/user/preferences/define", {
      method: "POST",
      body: JSON.stringify(activityTypeIds),
    }),
};
