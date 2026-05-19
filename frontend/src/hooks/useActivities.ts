import { useEffect, useState } from "react";

import { activitiesApi, type ActivityQuery } from "@/api/activities";
import type { Activity } from "@/api/types";

export function useActivities(query: ActivityQuery, enabled = true) {
  const { activityTypeId, limit, organizerId, page, participantId, status } = query;
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(Boolean(enabled));
  const [error, setError] = useState("");

  async function load() {
    if (!enabled) return;

    setLoading(true);
    setError("");
    try {
      setActivities(await activitiesApi.list({ activityTypeId, limit, organizerId, page, participantId, status }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar atividades");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function loadActivities() {
      if (!enabled) return;

      setLoading(true);
      setError("");
      try {
        setActivities(await activitiesApi.list({ activityTypeId, limit, organizerId, page, participantId, status }));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro ao carregar atividades");
      } finally {
        setLoading(false);
      }
    }

    loadActivities();
  }, [activityTypeId, enabled, limit, organizerId, page, participantId, status]);

  return { activities, setActivities, loading, error, reload: load };
}
