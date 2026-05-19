import { Check } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";

interface CheckinFormProps {
  loading?: boolean;
  checked?: boolean;
  onSubmit: (code: string) => Promise<void>;
}

export function CheckinForm({ loading = false, checked = false, onSubmit }: CheckinFormProps) {
  const [code, setCode] = useState("");
  const [done, setDone] = useState(checked);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!code.trim()) {
      setError("Informe o código de confirmação");
      return;
    }

    setError("");

    try {
      await onSubmit(code);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível confirmar o check-in");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8">
      <label htmlFor="checkin-code" className="mb-2 block text-xs font-bold uppercase text-[#171717]">
        FAÇA SEU CHECK-IN
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            id="checkin-code"
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            disabled={loading || done}
            placeholder="Código de confirmação"
            className="h-11 w-full rounded-lg border border-[#E5E5E5] px-3 pr-10 text-sm outline-none placeholder:text-[#A3A3A3] focus:border-[#737373] disabled:bg-[#F5F5F5] disabled:opacity-60"
          />
          {done && <Check className="absolute right-3 top-3 size-5 text-[#22C55E]" />}
        </div>
        <Button type="submit" disabled={loading || done} className="h-11 rounded-lg bg-[#22C55E] px-5 text-sm font-semibold text-white hover:bg-[#16A34A]">
          {done ? <Check className="size-4" /> : "Confirmar"}
        </Button>
      </div>
      {error && <p className="mt-1 text-xs text-[#EF4444]">{error}</p>}
    </form>
  );
}
