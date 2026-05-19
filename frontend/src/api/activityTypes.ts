import { request } from "@/api/client";
import type { ActivityType } from "@/api/types";
import { normalizeList } from "@/utils/formatters";

export const activityTypesApi = {
  list: async () => normalizeList(
    await request<ActivityType[] | { data?: ActivityType[]; value?: ActivityType[] }>("/activities/types"),
  ),
};
