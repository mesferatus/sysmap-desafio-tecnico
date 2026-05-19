import { CalendarDays, Lock, UsersRound } from "lucide-react";

import type { Activity } from "@/api/types";
import { activityFallbackImage, getActivityImage } from "@/utils/formatters";
import { formatDate } from "@/utils/time";

interface ActivityCardSmallProps {
  activity: Activity;
  onClick?: () => void;
}

export function ActivityCardSmall({ activity, onClick }: ActivityCardSmallProps) {
  const fallbackImage = activityFallbackImage(activity, true);
  const imageSource = getActivityImage(activity, true);

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full cursor-pointer items-center gap-3 px-0 py-1.5 text-left transition hover:bg-[#F5F5F5]"
    >
      <span className="relative block size-16 shrink-0 overflow-hidden rounded-lg">
        <img
          src={imageSource}
          alt={`Imagem da atividade ${activity.title}`}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.src = fallbackImage;
          }}
          className="h-full w-full object-cover"
        />
        {activity.requiresApproval && (
          <span className="absolute left-1 top-1 flex size-5 items-center justify-center rounded-full bg-[#22C55E]">
            <Lock className="size-3 text-white" />
          </span>
        )}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[13px] font-semibold text-[#171717]">{activity.title}</span>
        <span className="mt-1 flex items-center gap-1 text-[11px] text-[#737373]">
          <CalendarDays className="size-3 text-[#737373]" />
          {formatDate(activity.startDate)}
        </span>
        <span className="mt-1 flex items-center gap-1 text-[11px] text-[#737373]">
          <UsersRound className="size-3 text-[#737373]" />
          {activity.participantsCount ?? activity.participants?.length ?? 0} participantes
        </span>
      </span>
    </button>
  );
}
