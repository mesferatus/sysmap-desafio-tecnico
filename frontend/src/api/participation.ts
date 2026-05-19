import { request } from "@/api/client";
import { activitiesApi } from "@/api/activities";

export const participationApi = {
  subscribe: (activityId: string) =>
    request<void>(`/activities/${activityId}/subscribe`, { method: "POST" }).then(() => activitiesApi.get(activityId)),
  unsubscribe: (activityId: string) =>
    request<void>(`/activities/${activityId}/unsubscribe`, { method: "DELETE" }).then(() => activitiesApi.get(activityId)),
  checkin: (activityId: string, code: string) =>
    request<void>(`/activities/${activityId}/check-in`, {
      method: "PUT",
      body: JSON.stringify({ confirmationCode: code }),
    }).then(() => activitiesApi.get(activityId)),
  approve: (activityId: string, userId: string) =>
    request<void>(`/activities/${activityId}/approve`, {
      method: "PUT",
      body: JSON.stringify({ participantId: userId, approved: true }),
    }).then(() => activitiesApi.get(activityId)),
  reject: (activityId: string, userId: string) =>
    request<void>(`/activities/${activityId}/approve`, {
      method: "PUT",
      body: JSON.stringify({ participantId: userId, approved: false }),
    }).then(() => activitiesApi.get(activityId)),
};
