import { useEffect } from "react";

import { Button } from "@/components/ui/button";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const importantText = "Esta ação é irreversível e não poderá ser desfeita.";
  const hasImportantText = description.includes(importantText);
  const firstPart = hasImportantText ? description.replace(importantText, "").trim() : description;
  const titleId = "confirm-dialog-title";
  const descriptionId = "confirm-dialog-description";

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onCancel();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onCancel, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/55 p-3"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      <div className="flex min-h-[185px] w-full max-w-[572px] flex-col rounded bg-white px-12 py-9 text-left shadow-[0_16px_40px_rgba(0,0,0,0.2)]">
        <h2 id={titleId} className="font-heading text-[23px] font-normal uppercase leading-7 text-[#171717]">
          {title}
        </h2>
        <p id={descriptionId} className="mt-4 max-w-[430px] text-[13px] font-medium leading-[18px] text-[#737373]">
          {firstPart}
          {hasImportantText && (
            <>
              {" "}
              <strong className="font-bold text-[#404040]">{importantText}</strong>
            </>
          )}
        </p>
        <div className="mt-8 flex justify-end gap-3">
          <Button
            type="button"
            onClick={onCancel}
            variant="outline"
            className="h-12 min-w-[118px] rounded border border-[#737373] bg-white px-8 text-[13px] font-bold text-[#404040]"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="h-12 min-w-[118px] rounded bg-[#EF233C] px-8 text-[13px] font-bold text-white hover:bg-[#D90429] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
