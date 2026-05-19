import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

import { activitiesApi } from "@/api/activities";
import type { Activity } from "@/api/types";
import { ActivityCard } from "@/components/activity/ActivityCard";
import { ActivityCardSmall } from "@/components/activity/ActivityCardSmall";
import { ActivityForm } from "@/components/activity/ActivityForm";
import { ActivityModal } from "@/components/activity/ActivityModal";
import { ActivityTypeChip } from "@/components/activity/ActivityTypeChip";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { useActivityTypes } from "@/hooks/useActivityTypes";

function isVisible(activity: Activity): boolean {
  return activity.status !== "CANCELLED" && activity.status !== "CLOSED";
}

function appendUniqueActivities(current: Activity[], next: Activity[]): Activity[] {
  const knownIds = new Set(current.map((activity) => activity.id));
  return [...current, ...next.filter((activity) => !knownIds.has(activity.id))];
}

export function ActivityTypePage() {
  const { typeId = "" } = useParams();
  const navigate = useNavigate();
  const { types } = useActivityTypes();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const currentType = types.find((type) => type.id === typeId);
  const otherTypes = types.filter((type) => type.id !== typeId);
  const titleType = ((currentType?.name ?? typeId) || "ATIVIDADES").toLocaleUpperCase("pt-BR");

  useEffect(() => {
    async function loadActivities() {
      setLoading(true);
      setError("");

      try {
        const firstPage = await activitiesApi.list({ activityTypeId: typeId, status: "ACTIVE", page: 1, limit: 16 });
        setActivities(firstPage.filter(isVisible));
        setHasMore(firstPage.length >= 16);
        setPage(1);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro ao carregar atividades");
      } finally {
        setLoading(false);
      }
    }

    loadActivities();
  }, [typeId]);

  async function loadMore() {
    if (loadingMore) return;

    const nextPage = page + 1;
    setLoadingMore(true);
    setError("");

    try {
      const nextActivities = (await activitiesApi.list({ activityTypeId: typeId, status: "ACTIVE", page: nextPage, limit: 8 })).filter(isVisible);
      setActivities((current) => appendUniqueActivities(current, nextActivities));
      setPage(nextPage);
      setHasMore(nextActivities.length >= 8);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar mais atividades");
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <Header onCreate={() => setCreating(true)} />
      <main className="mx-auto max-w-[1220px] px-4 pb-12 pt-11 sm:px-0">
        <h1 className="mb-6 font-heading text-2xl font-normal uppercase tracking-normal text-[#171717]">POPULAR EM {titleType}</h1>
        {error && <p className="mt-3 text-sm text-[#EF4444]">{error}</p>}
        {loading && <p className="mt-6 text-sm text-[#A3A3A3]">Carregando atividades...</p>}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {activities.slice(0, 8).map((activity) => (
            <ActivityCard key={activity.id} activity={activity} onClick={() => setSelectedActivity(activity.id)} />
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {activities.slice(8).map((activity) => (
            <ActivityCardSmall key={activity.id} activity={activity} onClick={() => setSelectedActivity(activity.id)} />
          ))}
        </div>

        {!loading && activities.length === 0 && <p className="mt-6 text-sm text-[#A3A3A3]">Nenhuma atividade encontrada para este tipo.</p>}

        {hasMore && (
          <Button disabled={loadingMore} onClick={loadMore} variant="outline" className="mx-auto mt-6 flex gap-1.5 rounded-lg border-[#E5E5E5] bg-white px-8 py-2.5 text-sm text-[#404040] disabled:cursor-not-allowed">
            Ver mais <ChevronDown className="size-4" />
          </Button>
        )}

        <h2 className="mt-14 font-heading text-xl font-normal uppercase text-[#171717]">OUTROS TIPOS DE ATIVIDADE</h2>
        <div className="mt-4 flex gap-4 overflow-x-auto pb-1 [scrollbar-width:none]">
          {otherTypes.map((type) => (
            <ActivityTypeChip key={type.id} type={type} onClick={() => navigate(`/atividades/${type.id}`)} />
          ))}
        </div>
      </main>

      <ActivityModal activityId={selectedActivity} onClose={() => setSelectedActivity(null)} />
      <ActivityForm open={creating} mode="create" onClose={() => setCreating(false)} onSaved={() => setCreating(false)} />
    </div>
  );
}
