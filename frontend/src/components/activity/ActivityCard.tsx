import { CalendarDays, Lock, UsersRound } from "lucide-react";

import type { Activity } from "@/api/types";
import { activityFallbackImage, getActivityImage } from "@/utils/formatters";
import { formatDate } from "@/utils/time";

interface ActivityCardProps {
  activity: Activity;
  onClick?: () => void;
}

export function ActivityCard({ activity, onClick }: ActivityCardProps) {
  const fallbackImage = activityFallbackImage(activity);
  const imageSource = getActivityImage(activity);

  return (
    <button
      type="button"
      onClick={onClick}
      className="cursor-pointer overflow-hidden rounded-lg bg-white text-left transition hover:opacity-90"
    >
      <span className="relative block aspect-video overflow-hidden">
        <img
          src={imageSource}
          alt={`Imagem da atividade ${activity.title}`}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.src = fallbackImage;
          }}
          className="block h-full w-full object-cover"
        />
        {activity.requiresApproval && (
          <span className="absolute left-2 top-2 flex size-6 items-center justify-center rounded-full bg-[#22C55E]">
            <Lock className="size-3 text-white" />
          </span>
        )}
      </span>
      <span className="block pt-2">
        <span className="mb-1 block line-clamp-2 text-sm font-semibold text-[#171717]">
          {activity.title}
        </span>
        <span className="flex flex-wrap items-center gap-1 text-xs text-[#737373]">
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="size-3.5 text-[#737373]" />
            {formatDate(activity.startDate)}
          </span>
          <span className="mx-1">|</span>
          <span className="inline-flex items-center gap-1">
            <UsersRound className="size-3.5 text-[#737373]" />
            {activity.participantsCount ?? activity.participants?.length ?? 0}
          </span>
        </span>
      </span>
    </button>
  );
}
