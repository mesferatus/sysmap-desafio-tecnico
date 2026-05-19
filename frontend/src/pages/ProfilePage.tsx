import { ChevronDown, Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";

import { activitiesApi } from "@/api/activities";
import type { Activity, User } from "@/api/types";
import { usersApi } from "@/api/users";
import { ActivityCardSmall } from "@/components/activity/ActivityCardSmall";
import { ActivityForm } from "@/components/activity/ActivityForm";
import { ActivityModal } from "@/components/activity/ActivityModal";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { asset, imageUrl } from "@/utils/formatters";

const ACHIEVEMENTS = [5, 10, 15];

function getProgressPercent(xp: number, xpToNextLevel: number): number {
  const pct = xpToNextLevel > 0 ? (xp / xpToNextLevel) * 100 : 0;
  return Math.min(pct, 100);
}

function appendUniqueActivities(current: Activity[], next: Activity[]): Activity[] {
  const knownIds = new Set(current.map((activity) => activity.id));
  return [...current, ...next.filter((activity) => !knownIds.has(activity.id))];
}

function MedalIcon({ unlocked }: { unlocked: boolean }) {
  return (
    <span
      className={`flex size-[72px] items-center justify-center rounded-full bg-white/55 ${unlocked ? "" : "opacity-45 grayscale"}`}
      aria-hidden="true"
    >
      <img src={asset("profile-achievement-medal.png")} alt="" className="size-[72px] object-contain" />
    </span>
  );
}

function LevelBadges() {
  return (
    <div className="flex justify-end" aria-hidden="true">
      <img src={asset("profile-level-trophies.png")} alt="" className="h-[90px] w-[178px] object-contain" />
    </div>
  );
}

function EmptyProfileActivities({ message }: { message: string }) {
  return (
    <div className="flex h-40 items-center justify-center rounded bg-[#F5F5F5] px-6">
      <p className="text-center text-sm text-[#737373]">{message}</p>
    </div>
  );
}

export function ProfilePage() {
  const { user: authUser, updateUser } = useAuth();
  const [user, setUser] = useState<User | null>(authUser);
  const [mine, setMine] = useState<Activity[]>([]);
  const [history, setHistory] = useState<Activity[]>([]);
  const [historyPage, setHistoryPage] = useState(1);
  const [hasMoreHistory, setHasMoreHistory] = useState(true);
  const [loadingMoreHistory, setLoadingMoreHistory] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      const [currentUser, createdActivities, participatedActivities] = await Promise.all([
        usersApi.me(),
        activitiesApi.list({ organizerId: "me", page: 1, limit: 12 }),
        activitiesApi.list({ participantId: "me", page: 1, limit: 12 }),
      ]);

      setUser(currentUser);
      updateUser(currentUser);
      setMine(createdActivities);
      setHistory(participatedActivities);
      setHasMoreHistory(participatedActivities.length >= 12);
    }

    loadProfile();
  }, [updateUser]);

  async function loadMoreHistory() {
    if (loadingMoreHistory) return;

    const nextPage = historyPage + 1;
    setLoadingMoreHistory(true);

    try {
      const nextActivities = await activitiesApi.list({ participantId: "me", page: nextPage, limit: 8 });
      setHistory((current) => appendUniqueActivities(current, nextActivities));
      setHistoryPage(nextPage);
      setHasMoreHistory(nextActivities.length >= 8);
    } finally {
      setLoadingMoreHistory(false);
    }
  }

  const xp = user?.xp ?? 0;
  const xpToNextLevel = user?.xpToNextLevel ?? 50;
  const level = user?.level ?? 1;
  const progress = getProgressPercent(xp, xpToNextLevel);
  const participationCount = Math.max(user?.achievements?.length ?? 0, history.length);

  return (
    <div className="min-h-screen bg-white">
      <Header onCreate={() => setCreating(true)} />

      <main className="mx-auto max-w-[900px] p-6">
        <section className="relative">
          <div className="flex justify-end">
            <Link
              to="/perfil/editar"
              aria-label="Editar perfil"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-transparent px-3.5 py-1.5 text-[13px] text-[#404040] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] focus-visible:ring-offset-2"
            >
              <Pencil className="size-3.5" /> Editar perfil
            </Link>
          </div>

          <img
            src={imageUrl(user?.avatar, "profile-avatar-default.png")}
            alt={`Avatar de ${user?.name ?? "usuário"}`}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.src = asset("profile-avatar-default.png");
            }}
            className="mx-auto mt-6 block size-[120px] rounded-full border-[3px] border-[#22C55E] object-cover"
          />
          <h1 className="mb-8 mt-3 text-center font-heading text-[28px] font-normal uppercase leading-8 text-[#171717]">{user?.name}</h1>

          <div className="flex flex-col items-center justify-center gap-4 lg:flex-row">
            <div className="h-[156px] w-full max-w-[420px] rounded-lg bg-[#F5F5F5] px-8 py-6">
              <div className="grid h-full grid-cols-[minmax(96px,1fr)_auto] grid-rows-[1fr_auto]">
                <div>
                  <p className="text-xs font-semibold text-[#171717]">Seu nível é</p>
                  <p className="mt-1 text-[28px] font-bold leading-8 text-[#171717]">{level}</p>
                </div>

                <LevelBadges />

                <div className="col-span-2">
                  <div className="mb-2 flex items-end justify-between gap-3">
                    <p className="text-[11px] leading-4 text-[#404040]">Pontos para o próximo nível</p>
                    <p className="text-xs font-bold leading-4 text-[#171717]">
                      {xp}/{xpToNextLevel} <span className="text-[10px]">pts</span>
                    </p>
                  </div>
                  <div className="h-1.5 rounded-[3px] bg-[#D9D9D9]">
                    <div className="h-1.5 rounded-[3px] bg-[#00BC7D]" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex h-[156px] w-full max-w-[420px] items-center justify-center gap-7 rounded-lg bg-[#F5F5F5] px-8">
              {ACHIEVEMENTS.map((amount) => {
                const unlocked = participationCount >= amount;

                return (
                  <div key={amount} className="flex w-[76px] flex-col items-center gap-1">
                    <MedalIcon unlocked={unlocked} />
                    <p className="text-center text-[10px] leading-3 text-[#404040]">Participou de {amount} atividades</p>
                    {unlocked && <span className="mx-auto mt-0.5 block size-1.5 rounded-full bg-[#22C55E]" />}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <h2 className="mb-3 mt-8 font-heading text-xl font-normal uppercase text-[#171717]">MINHAS ATIVIDADES</h2>
        {mine.length ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {mine.map((activity) => (
              <ActivityCardSmall key={activity.id} activity={activity} onClick={() => setSelectedActivity(activity.id)} />
            ))}
          </div>
        ) : (
          <EmptyProfileActivities message="Você ainda não criou nenhuma atividade." />
        )}

        <h2 className="mb-3 mt-8 font-heading text-xl font-normal uppercase text-[#171717]">HISTÓRICO DE ATIVIDADES</h2>
        {history.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {history.map((activity) => (
              <ActivityCardSmall key={activity.id} activity={activity} onClick={() => setSelectedActivity(activity.id)} />
            ))}
          </div>
        ) : (
          <EmptyProfileActivities message="Seu histórico de atividades ainda está vazio." />
        )}

        {hasMoreHistory && (
          <div className="mt-8 flex justify-center">
            <Button disabled={loadingMoreHistory} onClick={loadMoreHistory} variant="outline" className="gap-1.5 rounded-lg border-[#E5E5E5] bg-white px-8 py-2.5 text-sm text-[#404040] disabled:cursor-not-allowed">
              Ver mais <ChevronDown className="size-4" />
            </Button>
          </div>
        )}
      </main>

      <ActivityModal activityId={selectedActivity} onClose={() => setSelectedActivity(null)} />
      <ActivityForm open={creating} mode="create" onClose={() => setCreating(false)} onSaved={() => setCreating(false)} />
    </div>
  );
}
