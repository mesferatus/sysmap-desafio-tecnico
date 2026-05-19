import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";

import type { Activity } from "@/api/types";
import { ActivityCard } from "@/components/activity/ActivityCard";
import { ActivityCardSmall } from "@/components/activity/ActivityCardSmall";
import { ActivityForm } from "@/components/activity/ActivityForm";
import { ActivityModal } from "@/components/activity/ActivityModal";
import { ActivityTypeChip } from "@/components/activity/ActivityTypeChip";
import { Header } from "@/components/layout/Header";
import { PreferencesModal } from "@/components/modals/PreferencesModal";
import { usersApi } from "@/api/users";
import { useActivities } from "@/hooks/useActivities";
import { useActivityTypes } from "@/hooks/useActivityTypes";
import { useAuth } from "@/hooks/useAuth";
import { storage } from "@/utils/storage";

interface ActivitySectionProps {
  typeId: string;
  name: string;
  onSelect: (id: string) => void;
}

interface SectionTitleProps {
  title: string;
  moreTo?: string;
}

function isVisible(activity: Activity): boolean {
  return activity.status !== "CANCELLED" && activity.status !== "CLOSED";
}

function EmptyState({ message }: { message: string }) {
  return <p className="col-span-full py-4 text-sm text-[#A3A3A3]">{message}</p>;
}

function SectionTitle({ title, moreTo }: SectionTitleProps) {
  return (
    <div className="mb-4 flex items-center justify-between gap-4">
      <h2 className="font-heading text-xl font-normal uppercase text-[#171717]">{title}</h2>
      {moreTo && <Link to={moreTo} className="text-sm font-semibold text-[#22C55E]">Ver mais</Link>}
    </div>
  );
}

function ActivitySection({ typeId, name, onSelect }: ActivitySectionProps) {
  const { activities } = useActivities({ activityTypeId: typeId, status: "ACTIVE", page: 1, limit: 6 });
  const visibleActivities = activities.filter(isVisible).slice(0, 6);

  return (
    <section>
      <SectionTitle title={name.toUpperCase()} moreTo={`/atividades/${typeId}`} />
      <div className="grid grid-cols-1 gap-0 sm:grid-cols-2">
        {visibleActivities.map((activity) => (
          <ActivityCardSmall key={activity.id} activity={activity} onClick={() => onSelect(activity.id)} />
        ))}
        {!visibleActivities.length && <EmptyState message="Nenhuma atividade encontrada." />}
      </div>
    </section>
  );
}

export function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { types } = useActivityTypes();
  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [preferences, setPreferences] = useState<string[]>(() => storage.getPreferences() ?? []);
  const [showPrefs, setShowPrefs] = useState(false);
  const recommendedType = preferences[0];
  const { activities: recommended, reload } = useActivities({ activityTypeId: recommendedType, status: "ACTIVE", page: 1, limit: 8 });
  const visibleRecommended = recommended.filter(isVisible);
  const sections = types.slice(0, 6);

  useEffect(() => {
    if (!user?.id) return;
    const currentUserId = user.id;

    async function loadPreferences() {
      try {
        const savedPreferences = await usersApi.getPreferences();
        setPreferences(savedPreferences);
        storage.setPreferences(savedPreferences);

        if (!savedPreferences.length && !storage.hasSeenPreferencesModal(currentUserId)) {
          storage.markPreferencesModalSeen(currentUserId);
          setShowPrefs(true);
        }
      } catch {
        const localPreferences = storage.getPreferences() ?? [];
        setPreferences(localPreferences);
        if (!localPreferences.length && !storage.hasSeenPreferencesModal(currentUserId)) {
          storage.markPreferencesModalSeen(currentUserId);
          setShowPrefs(true);
        }
      }
    }

    loadPreferences();
  }, [user?.id]);

  function handlePreferencesSaved(nextPreferences?: string[]) {
    if (nextPreferences) setPreferences(nextPreferences);
    reload();
  }

  return (
    <div className="min-h-screen bg-white">
      <Header onCreate={() => setCreating(true)} />
      <main className="mx-auto max-w-[1220px] px-4 pb-12 pt-11 sm:px-0">
        <SectionTitle title="RECOMENDADO PARA VOCÊ" moreTo={recommendedType ? `/atividades/${recommendedType}` : undefined} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visibleRecommended.map((activity) => (
            <ActivityCard key={activity.id} activity={activity} onClick={() => setSelectedActivity(activity.id)} />
          ))}
          {!visibleRecommended.length && <EmptyState message="Nenhuma atividade recomendada encontrada." />}
        </div>

        <h2 className="mt-14 font-heading text-xl font-normal uppercase text-[#171717]">TIPOS DE ATIVIDADE</h2>
        <div className="mt-4 flex gap-4 overflow-x-auto pb-1 [scrollbar-width:none]">
          {types.map((type) => (
            <ActivityTypeChip key={type.id} type={type} onClick={() => navigate(`/atividades/${type.id}`)} />
          ))}
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-2">
          {sections.map((type) => (
            <ActivitySection key={type.id} typeId={type.id} name={type.name} onSelect={setSelectedActivity} />
          ))}
        </div>
      </main>

      <PreferencesModal open={showPrefs} onClose={() => setShowPrefs(false)} onSaved={handlePreferencesSaved} />
      <ActivityModal activityId={selectedActivity} onClose={() => setSelectedActivity(null)} onChanged={reload} />
      <ActivityForm open={creating} mode="create" onClose={() => setCreating(false)} onSaved={() => reload()} />
    </div>
  );
}
