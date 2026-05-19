import { CalendarDays, Check, LayoutList, Lock, OctagonX, Pencil, ScanLine, UsersRound, X } from "lucide-react";
import { useEffect, useState } from "react";

import { activitiesApi } from "@/api/activities";
import { participationApi } from "@/api/participation";
import type { Activity, Participation } from "@/api/types";
import { ActivityForm } from "@/components/activity/ActivityForm";
import { ActivityMap } from "@/components/activity/ActivityMap";
import { CheckinForm } from "@/components/activity/CheckinForm";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { activityFallbackImage, asset, getActivityImage, imageUrl } from "@/utils/formatters";
import { formatDate, isWithin30Min } from "@/utils/time";

interface ActivityModalProps {
  activityId: string | null;
  onClose: () => void;
  onChanged?: () => void;
}

interface ActionAreaProps {
  activity: Activity;
  participation?: Participation;
  userId: string;
  loading: boolean;
  currentTime: number;
  onJoin: () => void;
  onLeave: () => void;
  onCheckin: (code: string) => Promise<void>;
  onCloseActivity: () => void;
  onEdit: () => void;
}

interface ParticipantListProps {
  activity: Activity;
  loading: boolean;
  currentTime: number;
  onApprove: (userId: string) => void;
  onReject: (userId: string) => void;
}

function StateButton({ label, danger = false, pending = false, icon = false }: { label: string; danger?: boolean; pending?: boolean; icon?: boolean }) {
  const classes = pending
    ? "border-none bg-[#22C55E] text-white cursor-not-allowed"
    : danger
      ? "bg-[#FEE2E2] text-[#EF4444] cursor-not-allowed"
      : "border border-[#E5E5E5] bg-[#F5F5F5] text-[#A3A3A3] cursor-default";

  return (
    <div className={`mt-8 flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold ${classes}`}>
      {icon && <OctagonX className="size-4" />}
      {label}
    </div>
  );
}

function ActionArea({
  activity,
  participation,
  userId,
  loading,
  currentTime,
  onJoin,
  onLeave,
  onCheckin,
  onCloseActivity,
  onEdit,
}: ActionAreaProps) {
  const isOrganizer = activity.organizerId === userId;
  const near = isWithin30Min(activity.startDate, currentTime);

  if (activity.status === "CANCELLED") return <StateButton label="Atividade cancelada" danger icon />;
  if (activity.status === "CLOSED") return <StateButton label="Atividade encerrada" />;

  if (isOrganizer) {
    return (
      <div className="mt-8 space-y-3">
        <Button disabled={loading} onClick={onCloseActivity} className="h-11 w-full gap-2 rounded-lg bg-[#22C55E] text-sm font-semibold text-white hover:bg-[#16A34A] disabled:cursor-not-allowed disabled:opacity-60">
          <LayoutList className="size-4" /> Encerrar atividade
        </Button>
        {!near && (
          <Button type="button" onClick={onEdit} disabled={loading} variant="outline" className="h-11 w-full gap-2 rounded-lg border-[#E5E5E5] text-sm font-semibold text-[#404040] disabled:cursor-not-allowed disabled:opacity-60">
            <Pencil className="size-4" /> Editar
          </Button>
        )}
      </div>
    );
  }

  if (!participation) {
    return (
      <Button disabled={loading} onClick={onJoin} className="mt-8 h-11 w-full rounded-lg bg-[#22C55E] text-sm font-semibold text-white hover:bg-[#16A34A] disabled:cursor-not-allowed disabled:opacity-60">
        Participar
      </Button>
    );
  }

  if (participation.status === "PENDING") return <StateButton label="Aguardando aprovação" pending />;
  if (participation.status === "REJECTED") return <StateButton label="Inscrição negada" danger icon />;
  if (participation.status === "CHECKED_IN") return <StateButton label="Check-in realizado" />;
  if (participation.status === "APPROVED" && near) return <CheckinForm loading={loading} onSubmit={onCheckin} />;

  return (
    <Button disabled={loading} onClick={onLeave} variant="outline" className="mt-8 h-11 w-full rounded-lg border-[1.5px] border-[#EF4444] bg-transparent text-sm font-semibold text-[#EF4444] hover:bg-[#FEE2E2] disabled:cursor-not-allowed disabled:opacity-60">
      Desinscrever
    </Button>
  );
}

function ParticipantList({ activity, loading, currentTime, onApprove, onReject }: ParticipantListProps) {
  const { user } = useAuth();
  const isOrganizer = activity.organizerId === user?.id;
  const locked = isWithin30Min(activity.startDate, currentTime);
  const participants = activity.participants ?? [];

  return (
    <div className="flex max-h-[200px] flex-col gap-2.5 overflow-y-auto pr-2">
      {participants.length === 0 && <p className="text-sm text-[#A3A3A3]">Nenhum participante ainda.</p>}
      {participants.map((participant) => (
        <div key={participant.id ?? participant.userId} className="flex items-center gap-2.5">
          <img
            src={imageUrl(participant.user?.avatar, "profile-avatar-default.png")}
            alt={`Avatar de ${participant.user?.name ?? "participante"}`}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.src = asset("profile-avatar-default.png");
            }}
            className="size-10 rounded-full object-cover"
          />

          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-[#171717]">{participant.user?.name ?? "Participante"}</span>
            {participant.userId === activity.organizerId && <span className="text-xs text-[#A3A3A3]">Organizador</span>}
          </span>

          {isOrganizer && participant.status === "PENDING" && (
            <span className="flex gap-2">
              <button disabled={loading || locked} type="button" onClick={() => onApprove(participant.id ?? participant.userId)} className="flex size-7 cursor-pointer items-center justify-center rounded-full border-none bg-[#22C55E] text-white disabled:cursor-not-allowed disabled:opacity-50" aria-label="Aprovar">
                <Check className="size-3.5" />
              </button>
              <button disabled={loading || locked} type="button" onClick={() => onReject(participant.id ?? participant.userId)} className="flex size-7 cursor-pointer items-center justify-center rounded-full border-none bg-[#EF4444] text-white disabled:cursor-not-allowed disabled:opacity-50" aria-label="Reprovar">
                <X className="size-3.5" />
              </button>
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

export function ActivityModal({ activityId, onClose, onChanged }: ActivityModalProps) {
  const { user } = useAuth();
  const [activity, setActivity] = useState<Activity | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [clock, setClock] = useState(0);

  useEffect(() => {
    if (!activityId) return;
    const currentActivityId = activityId;

    async function loadActivity() {
      setLoading(true);
      setError("");

      try {
        setActivity(await activitiesApi.get(currentActivityId));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro ao carregar atividade");
      } finally {
        setLoading(false);
      }
    }

    loadActivity();
  }, [activityId]);

  useEffect(() => {
    if (!activityId) return;

    setClock(Date.now());
    const intervalId = window.setInterval(() => setClock(Date.now()), 30_000);
    return () => window.clearInterval(intervalId);
  }, [activityId]);

  if (!activityId) return null;

  const participation = activity?.participation ?? activity?.participants?.find((participant) => participant.userId === user?.id);
  const isOrganizer = Boolean(activity && user && activity.organizerId === user.id);
  const nearStart = Boolean(activity && isWithin30Min(activity.startDate, clock));
  const tallModal = Boolean(activity && ((isOrganizer && nearStart) || participation?.status === "CHECKED_IN" || (participation?.status === "APPROVED" && nearStart)));

  async function runAction(action: () => Promise<Activity>, rethrow = false) {
    setActionLoading(true);
    setError("");

    try {
      const updatedActivity = await action();
      setActivity(updatedActivity);
      onChanged?.();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro na operação";
      setError(message);
      if (rethrow) throw err instanceof Error ? err : new Error(message);
    } finally {
      setActionLoading(false);
    }
  }

  async function joinActivity() {
    if (!activity || !user) return;

    const previousActivity = activity;
    const optimisticStatus = activity.requiresApproval ? "PENDING" : "APPROVED";
    setActivity({
      ...activity,
      participation: { userId: user.id, status: optimisticStatus },
      participantsCount: (activity.participantsCount ?? activity.participants?.length ?? 0) + 1,
    });

    try {
      await runAction(() => participationApi.subscribe(activity.id), true);
    } catch {
      setActivity(previousActivity);
    }
  }

  async function leaveActivity() {
    if (!activity) return;

    const previousActivity = activity;
    setActivity({
      ...activity,
      participation: undefined,
      participantsCount: Math.max((activity.participantsCount ?? activity.participants?.length ?? 1) - 1, 0),
    });

    try {
      await runAction(() => participationApi.unsubscribe(activity.id), true);
    } catch {
      setActivity(previousActivity);
    }
  }

  if (editing && activity) {
    return (
      <ActivityForm
        open
        mode="edit"
        activity={activity}
        onClose={() => setEditing(false)}
        onSaved={(updatedActivity) => {
          setActivity(updatedActivity);
          setEditing(false);
          onChanged?.();
        }}
        onDeleted={() => {
          onChanged?.();
          onClose();
        }}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717] p-6" role="dialog" aria-modal="true">
      <div className={`relative flex max-h-[calc(100vh-48px)] w-full max-w-[848px] overflow-hidden rounded-lg bg-white p-12 ${tallModal ? "h-[790px]" : "h-[752px]"}`}>
        <button type="button" onClick={onClose} className="absolute right-4 top-4 flex size-8 items-center justify-center border-none bg-transparent text-[#A3A3A3]" aria-label="Fechar">
          <X className="size-5" />
        </button>

        {loading && <p className="m-auto text-sm text-[#404040]">Carregando...</p>}

        {activity && user && (
          <>
            <section className="flex basis-[45%] shrink-0 flex-col gap-4">
              <img
                src={getActivityImage(activity)}
                alt={`Imagem da atividade ${activity.title}`}
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.src = activityFallbackImage(activity);
                }}
                className="aspect-[4/3] w-full rounded-lg bg-[#F5F5F5] object-contain"
              />
              <h2 className="text-base font-bold uppercase text-[#171717]">{activity.title}</h2>
              <p className="text-sm leading-5 text-[#404040]">{activity.description}</p>

              <div className="space-y-3 text-[13px] text-[#404040]">
                <p className="flex items-center gap-2"><CalendarDays className="size-4 text-[#22C55E]" />{formatDate(activity.startDate)}</p>
                <p className="flex items-center gap-2"><UsersRound className="size-4 text-[#22C55E]" />{activity.participantsCount ?? activity.participants?.length ?? 0} participantes</p>
                <p className="flex items-center gap-2"><Lock className="size-4 text-[#22C55E]" />{activity.requiresApproval ? "Mediante aprovação" : "Inscrição pública"}</p>
              </div>

              <ActionArea
                activity={activity}
                participation={participation}
                userId={user.id}
                loading={actionLoading}
                currentTime={clock}
                onJoin={joinActivity}
                onLeave={leaveActivity}
                onCheckin={(code) => runAction(() => participationApi.checkin(activity.id, code), true)}
                onCloseActivity={() => runAction(() => activitiesApi.close(activity.id))}
                onEdit={() => setEditing(true)}
              />

              {error && <p className="text-center text-xs text-[#EF4444]">{error}</p>}
            </section>

            <div className="mx-6 w-px bg-[#E5E5E5]" />

            <section className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-2">
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.06em] text-[#171717]">PONTO DE ENCONTRO</h3>
                <ActivityMap lat={activity.latitude} lng={activity.longitude} height={180} />
              </div>

              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.06em] text-[#171717]">PARTICIPANTES</h3>
                <ParticipantList
                  activity={activity}
                  loading={actionLoading}
                  currentTime={clock}
                  onApprove={(participantId) => runAction(() => participationApi.approve(activity.id, participantId))}
                  onReject={(participantId) => runAction(() => participationApi.reject(activity.id, participantId))}
                />
              </div>

              {isOrganizer && nearStart && (
                <div>
                  <p className="flex items-center gap-1 text-xs text-[#A3A3A3]">
                    <ScanLine className="size-3.5" /> Código de check-in
                  </p>
                  <p className="mt-1 text-[28px] font-bold tracking-[0.1em] text-[#171717]">{activity.checkinCode ?? "----"}</p>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
