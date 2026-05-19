import { useState } from "react";

import { usersApi } from "@/api/users";
import { ActivityTypeChip } from "@/components/activity/ActivityTypeChip";
import { Button } from "@/components/ui/button";
import { useActivityTypes } from "@/hooks/useActivityTypes";
import { storage } from "@/utils/storage";

interface PreferencesModalProps {
  open: boolean;
  onClose: () => void;
  onSaved?: (preferences: string[]) => void;
}

export function PreferencesModal({ open, onClose, onSaved }: PreferencesModalProps) {
  const { types } = useActivityTypes();
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((selectedId) => selectedId !== id) : [...current, id],
    );
  }

  async function confirm() {
    setLoading(true);
    setError("");

    try {
      await usersApi.preferences(selected);
      storage.setPreferences(selected);
      onSaved?.(selected);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar preferências");
    } finally {
      setLoading(false);
    }
  }

  function skip() {
    sessionStorage.setItem("fitmeet:skipped-prefs", "true");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717] p-4" role="dialog" aria-modal="true" onClick={skip}>
      <div className="flex h-[544px] w-full max-w-[528px] flex-col gap-12 rounded-lg bg-white p-12" onClick={(event) => event.stopPropagation()}>
        <h2 className="text-center text-base font-bold uppercase text-[#171717]">
          SELECIONE AS SUAS ATIVIDADES PREFERIDAS
        </h2>

        <div className="grid grid-cols-4 gap-4">
          {types.map((type) => (
            <ActivityTypeChip key={type.id} type={type} selected={selected.includes(type.id)} onClick={() => toggle(type.id)} />
          ))}
        </div>

        {error && <p className="text-center text-xs text-[#EF4444]">{error}</p>}

        <div className="mt-auto flex justify-center gap-4">
          <Button type="button" onClick={confirm} disabled={loading} className="h-auto rounded-lg bg-[#22C55E] px-8 py-3 text-sm font-semibold text-white hover:bg-[#16A34A]">
            Confirmar
          </Button>
          <Button type="button" onClick={skip} variant="outline" className="h-auto rounded-lg border-[#E5E5E5] bg-transparent px-8 py-3 text-sm font-medium text-[#404040]">
            Pular
          </Button>
        </div>
      </div>
    </div>
  );
}
