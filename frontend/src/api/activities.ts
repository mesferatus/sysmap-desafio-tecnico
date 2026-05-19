import { request } from "@/api/client";
import type { Activity, Paginated, Participation } from "@/api/types";
import { cleanActivityDescription, cleanActivityTitle } from "@/utils/formatters";

export interface ActivityQuery {
  activityTypeId?: string;
  status?: string;
  page?: number;
  limit?: number;
  organizerId?: string;
  participantId?: string;
}

function params(query: ActivityQuery) {
  const search = new URLSearchParams();
  const mapped = {
    ...query,
    pageSize: query.limit,
    typeId: query.activityTypeId,
  };
  delete (mapped as Record<string, unknown>).limit;
  delete (mapped as Record<string, unknown>).activityTypeId;
  delete (mapped as Record<string, unknown>).status;
  delete (mapped as Record<string, unknown>).organizerId;
  delete (mapped as Record<string, unknown>).participantId;
  Object.entries(mapped).forEach(([key, value]) => {
    if (value !== undefined && value !== "") search.set(key, String(value));
  });
  return search.toString();
}

interface BackendActivity {
  id: string;
  title: string;
  description: string;
  type: string;
  confirmationCode?: string;
  participantCount?: number;
  image?: string;
  address?: { latitude?: number; longitude?: number };
  scheduledDate?: string;
  completedAt?: string;
  creator?: { id: string; name: string; avatar?: string };
  userSubscriptionStatus?: "WAITING" | "APPROVED" | "REJECTED";
  private?: boolean;
}

interface BackendParticipant {
  id: string;
  userId: string;
  name: string;
  avatar?: string;
  subscriptionStatus: "WAITING" | "APPROVED" | "REJECTED";
  confirmedAt?: string;
}

function statusFromActivity(activity: BackendActivity): Activity["status"] {
  return activity.completedAt ? "CLOSED" : "ACTIVE";
}

function participationStatus(status?: BackendActivity["userSubscriptionStatus"] | BackendParticipant["subscriptionStatus"]): Participation["status"] | undefined {
  if (status === "WAITING") return "PENDING";
  if (status === "APPROVED") return "APPROVED";
  if (status === "REJECTED") return "REJECTED";
  return undefined;
}

export function mapActivity(activity: BackendActivity): Activity {
  const participation = participationStatus(activity.userSubscriptionStatus);
  const title = cleanActivityTitle(activity.title, activity.type);

  return {
    id: activity.id,
    title,
    description: cleanActivityDescription(activity.description, activity.type, title),
    image: activity.image,
    activityTypeId: activity.type,
    activityType: { id: activity.type, name: activity.type },
    startDate: activity.scheduledDate ?? new Date().toISOString(),
    latitude: activity.address?.latitude ?? -23.55052,
    longitude: activity.address?.longitude ?? -46.633308,
    requiresApproval: Boolean(activity.private),
    status: statusFromActivity(activity),
    organizerId: activity.creator?.id ?? "",
    organizer: activity.creator
      ? { ...activity.creator, email: "", cpf: "", level: 1, xp: 0, xpToNextLevel: 50 }
      : undefined,
    checkinCode: activity.confirmationCode,
    participantsCount: activity.participantCount ?? 0,
    participation: participation
      ? { userId: "", status: participation }
      : undefined,
  };
}

export function mapParticipant(participant: BackendParticipant): Participation {
  return {
    id: participant.id,
    userId: participant.userId,
    status: participant.confirmedAt ? "CHECKED_IN" : participationStatus(participant.subscriptionStatus) ?? "PENDING",
    user: {
      id: participant.userId,
      name: participant.name,
      avatar: participant.avatar,
      email: "",
      cpf: "",
      level: 1,
      xp: 0,
      xpToNextLevel: 50,
    },
  };
}

function normalizeActivities(payload: BackendActivity[] | { activities?: BackendActivity[] } | Paginated<BackendActivity>) {
  if (Array.isArray(payload)) return payload;
  const value = payload as {
    activities?: BackendActivity[];
    data?: BackendActivity[];
    items?: BackendActivity[];
    results?: BackendActivity[];
  };
  return value.activities ?? value.data ?? value.items ?? value.results ?? [];
}

export const activitiesApi = {
  list: async (query: ActivityQuery = {}) => {
    const qs = params(query);
    let path = "/activities";
    if (query.organizerId === "me") path = "/activities/user/creator";
    if (query.participantId === "me") path = "/activities/user/participant";
    const payload = await request<BackendActivity[] | { activities?: BackendActivity[] } | Paginated<BackendActivity>>(`${path}${qs ? `?${qs}` : ""}`);
    return normalizeActivities(payload).map(mapActivity);
  },
  get: async (id: string) => {
    const [activity, participants] = await Promise.all([
      request<BackendActivity[]>("/activities/all").then((activities) => {
        const match = activities.find((item) => item.id === id);
        if (!match) throw new Error("Atividade não encontrada");
        return match;
      }),
      request<BackendParticipant[]>(`/activities/${id}/participants`).catch(() => []),
    ]);
    return { ...mapActivity(activity), participants: participants.map(mapParticipant) };
  },
  create: (data: FormData) =>
    request<BackendActivity>("/activities/new", { method: "POST", body: data }).then(mapActivity),
  update: (id: string, data: FormData) =>
    request<BackendActivity>(`/activities/${id}/update`, { method: "PUT", body: data }).then(mapActivity),
  cancel: (id: string) => request<void>(`/activities/${id}/delete`, { method: "DELETE" }),
  close: (id: string) =>
    request<BackendActivity>(`/activities/${id}/conclude`, { method: "PUT" }).then(mapActivity),
};
