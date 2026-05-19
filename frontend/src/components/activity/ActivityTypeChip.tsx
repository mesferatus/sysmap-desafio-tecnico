import type { ActivityType } from "@/api/types";
import { cn } from "@/lib/utils";
import { activityTypeFallbackImage, imageUrl } from "@/utils/formatters";

interface ActivityTypeChipProps {
  type: ActivityType;
  selected?: boolean;
  onClick?: () => void;
}

export function ActivityTypeChip({ type, selected = false, onClick }: ActivityTypeChipProps) {
  const fallbackImage = activityTypeFallbackImage(type.name);
  const imageSource = imageUrl(type.image, fallbackImage);

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-w-[72px] shrink-0 cursor-pointer flex-col items-center gap-1.5 text-center"
      aria-pressed={selected}
    >
      <img
        src={imageSource}
        alt={`Tipo de atividade ${type.name}`}
        loading="lazy"
        onError={(event) => {
          event.currentTarget.src = fallbackImage;
        }}
        className={cn(
          "size-[72px] rounded-full border-[2.5px] border-transparent object-cover",
          selected && "border-[2.5px] border-[#22C55E]",
        )}
      />
      <span className="text-xs leading-4 text-[#404040]">{type.name}</span>
    </button>
  );
}
