import { useEffect, useState } from "react";

import { activityTypesApi } from "@/api/activityTypes";
import type { ActivityType } from "@/api/types";

export function useActivityTypes() {
  const [types, setTypes] = useState<ActivityType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      setTypes(await activityTypesApi.list());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar tipos");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function loadTypes() {
      setLoading(true);
      setError("");
      try {
        setTypes(await activityTypesApi.list());
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro ao carregar tipos");
      } finally {
        setLoading(false);
      }
    }

    loadTypes();
  }, []);

  return { types, loading, error, reload: load };
}
