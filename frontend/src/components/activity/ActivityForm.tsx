import { CalendarDays, Camera, ImageIcon, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { activitiesApi } from "@/api/activities";
import type { Activity } from "@/api/types";
import { ActivityMap } from "@/components/activity/ActivityMap";
import { ActivityTypeChip } from "@/components/activity/ActivityTypeChip";
import { ConfirmDialog } from "@/components/modals/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { useActivityTypes } from "@/hooks/useActivityTypes";
import { imageUrl } from "@/utils/formatters";

interface ActivityFormProps {
  open: boolean;
  mode: "create" | "edit";
  activity?: Activity;
  onClose: () => void;
  onSaved: (activity: Activity) => void;
  onDeleted?: () => void;
}

interface ActivityFormValues {
  title: string;
  description: string;
  activityTypeId: string;
  requiresApproval: boolean;
  startDate: string;
}

interface FormErrors {
  title?: string;
  description?: string;
  type?: string;
  image?: string;
  map?: string;
  date?: string;
}

interface Point {
  lat: number;
  lng: number;
}

interface TextInputProps {
  id: string;
  label: string;
  value: string;
  type?: string;
  placeholder: string;
  error?: string;
  icon?: boolean;
  onChange: (value: string) => void;
  onBlur?: () => void;
}

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

function FieldLabel({ label, error, htmlFor }: { label: string; error?: string; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className={`mb-2 block text-base font-medium leading-5 ${error ? "text-[#EF4444]" : "text-[#171717]"}`}>
      {label}
    </label>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return <p className="mt-1 text-xs leading-4 text-[#EF4444]">{message}</p>;
}

function TextInput({ id, label, value, type = "text", placeholder, error, icon = false, onChange, onBlur }: TextInputProps) {
  return (
    <div>
      <FieldLabel htmlFor={id} label={label} error={error} />
      <div className="relative">
        <input
          id={id}
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          className={`h-11 w-full rounded-lg border px-3 text-sm text-[#171717] outline-none placeholder:text-[#A3A3A3] focus:border-[#737373] ${icon ? "pr-11" : ""} ${error ? "border-[#EF4444]" : "border-[#E5E5E5]"}`}
        />
        {icon && <CalendarDays className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-[#A3A3A3]" />}
      </div>
      {error && <ErrorMessage message={error} />}
    </div>
  );
}

export function ActivityForm({ open, mode, activity, onClose, onSaved, onDeleted }: ActivityFormProps) {
  const { types } = useActivityTypes();
  const isCreate = mode === "create";
  const [form, setForm] = useState<ActivityFormValues>({
    title: "",
    description: "",
    activityTypeId: "",
    requiresApproval: false,
    startDate: "",
  });
  const [point, setPoint] = useState<Point | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const existingPreview = activity?.image ? imageUrl(activity.image) : "";
  const preview = previewUrl || existingPreview;

  useEffect(() => {
    if (!open) return;

    setForm({
      title: activity?.title ?? "",
      description: activity?.description ?? "",
      activityTypeId: activity?.activityTypeId ?? "",
      requiresApproval: activity?.requiresApproval ?? false,
      startDate: activity?.startDate?.slice(0, 16) ?? "",
    });
    setPoint(activity ? { lat: activity.latitude, lng: activity.longitude } : null);
    setImage(null);
    setPreviewUrl("");
    setErrors({});
    setApiError("");
  }, [activity, open]);

  useEffect(() => {
    if (!image) {
      setPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(image);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [image]);

  if (!open) return null;

  function updateField(field: keyof ActivityFormValues, value: string | boolean) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field === "activityTypeId" ? "type" : field === "startDate" ? "date" : field]: "" }));
  }

  function validate() {
    const nextErrors: FormErrors = {
      title: form.title.trim() ? "" : "Título é obrigatório",
      description: form.description.trim() ? "" : "Descrição é obrigatória",
      type: form.activityTypeId ? "" : "Selecione um tipo de atividade",
      map: point ? "" : "Selecione o ponto de encontro no mapa",
      image: mode === "create" && !image ? "Selecione uma imagem" : "",
      date: form.startDate ? "" : "Selecione a data e hora",
    };

    setErrors(nextErrors);
    return !Object.values(nextErrors).some(Boolean);
  }

  function handleImageChange(file?: File) {
    if (!file) {
      setImage(null);
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setImage(null);
      setErrors((current) => ({ ...current, image: "A imagem deve ter no máximo 5MB" }));
      return;
    }

    setImage(file);
    setErrors((current) => ({ ...current, image: "" }));
  }

  function buildFormData() {
    const data = new FormData();

    if (image) data.set("image", image);
    data.set("title", form.title);
    data.set("description", form.description);
    data.set("typeId", form.activityTypeId);
    data.set("address", JSON.stringify({ latitude: point?.lat, longitude: point?.lng }));
    data.set("private", String(form.requiresApproval));
    data.set("scheduledDate", new Date(form.startDate).toISOString());

    return data;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setApiError("");

    try {
      const savedActivity = mode === "create" || !activity
        ? await activitiesApi.create(buildFormData())
        : await activitiesApi.update(activity.id, buildFormData());

      onSaved(savedActivity);
      onClose();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Erro ao salvar atividade");
    } finally {
      setLoading(false);
    }
  }

  async function cancelActivity() {
    if (!activity) return;

    setLoading(true);

    try {
      await activitiesApi.cancel(activity.id);
      onDeleted?.();
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717] p-6" role="dialog" aria-modal="true">
      <form
        onSubmit={handleSubmit}
        className={`relative flex max-h-[calc(100vh-48px)] w-full max-w-[784px] flex-col overflow-hidden rounded-lg bg-white p-12 ${mode === "edit" ? "h-[790px]" : "h-[770px]"}`}
      >
        <button type="button" onClick={onClose} className="absolute right-4 top-4 flex size-8 items-center justify-center border-none bg-transparent text-[#A3A3A3]" aria-label="Fechar">
          <X className="size-5" />
        </button>

        <h2 className="shrink-0 font-heading text-2xl font-normal uppercase leading-7 text-[#171717]">
          {mode === "create" ? "NOVA ATIVIDADE" : "EDITAR ATIVIDADE"}
        </h2>

        <div className="mt-8 grid min-h-0 flex-1 gap-6 overflow-y-auto pr-2 lg:grid-cols-2">
          <div className={isCreate ? "space-y-3" : "space-y-4"}>
            <div>
              <FieldLabel htmlFor="activity-image" label="Imagem *" error={errors.image} />
              <label htmlFor="activity-image" className={`relative flex cursor-pointer items-center justify-center overflow-hidden rounded-lg border-[1.5px] border-dashed border-[#E5E5E5] bg-[#FAFAFA] ${isCreate ? "h-32" : "h-40"}`}>
                {preview ? (
                  <img src={preview} alt={`Imagem da atividade ${form.title || "selecionada"}`} className={`w-full rounded-lg object-cover ${isCreate ? "h-32" : "h-40"}`} />
                ) : (
                  <ImageIcon className="size-8 text-[#A3A3A3]" />
                )}
                {preview && <Camera className="absolute right-3 top-3 size-8 rounded-full bg-white p-2 text-[#22C55E]" />}
                <input id="activity-image" type="file" accept="image/*" hidden onChange={(event) => handleImageChange(event.target.files?.[0])} />
              </label>
              {errors.image && <ErrorMessage message={errors.image} />}
            </div>

            <TextInput id="activity-title" label="Título *" value={form.title} error={errors.title} placeholder="Ex: Corrida no parque" onChange={(value) => updateField("title", value)} onBlur={validate} />

            <div>
              <FieldLabel htmlFor="activity-description" label="Descrição *" error={errors.description} />
              <textarea
                id="activity-description"
                value={form.description}
                onChange={(event) => updateField("description", event.target.value)}
                onBlur={validate}
                placeholder="Descreva a atividade"
                rows={isCreate ? 3 : 5}
                className={`w-full resize-none rounded-lg border px-3 py-3 text-sm text-[#171717] outline-none placeholder:text-[#A3A3A3] focus:border-[#737373] ${errors.description ? "border-[#EF4444]" : "border-[#E5E5E5]"}`}
              />
              {errors.description && <ErrorMessage message={errors.description} />}
            </div>

            <TextInput id="activity-date" label="Data *" value={form.startDate} type="datetime-local" placeholder="dd/mm/aaaa, --:--" error={errors.date} icon onChange={(value) => updateField("startDate", value)} onBlur={validate} />
          </div>

          <div className={isCreate ? "space-y-3" : "space-y-4"}>
            <div>
              <FieldLabel label="Tipo de atividade *" error={errors.type} />
              <div className="flex gap-4 overflow-x-auto pb-1 [scrollbar-width:none]">
                {types.map((type) => (
                  <ActivityTypeChip key={type.id} type={type} selected={type.id === form.activityTypeId} onClick={() => updateField("activityTypeId", type.id)} />
                ))}
              </div>
              {errors.type && <ErrorMessage message={errors.type} />}
            </div>

            <div>
              <FieldLabel label="Ponto de encontro *" error={errors.map} />
              <ActivityMap lat={point?.lat} lng={point?.lng} interactive onSelect={setPoint} height={isCreate ? 160 : 200} />
              {errors.map && <ErrorMessage message={errors.map} />}
            </div>

            <div>
              <FieldLabel label="Aprovação" />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => updateField("requiresApproval", true)}
                  className={`rounded-md border-none px-5 py-2 text-sm font-medium ${form.requiresApproval ? "bg-[#1F2937] text-white" : "bg-[#F3F4F6] text-[#374151]"}`}
                >
                  Sim
                </button>
                <button
                  type="button"
                  onClick={() => updateField("requiresApproval", false)}
                  className={`rounded-md border-none px-5 py-2 text-sm font-medium ${!form.requiresApproval ? "bg-[#1F2937] text-white" : "bg-[#F3F4F6] text-[#374151]"}`}
                >
                  Não
                </button>
              </div>
            </div>
          </div>
        </div>

        {apiError && <p className="mt-4 shrink-0 text-center text-xs text-[#EF4444]">{apiError}</p>}

        <div className={`shrink-0 ${apiError ? "mt-4" : "mt-8"} ${mode === "edit" ? "grid grid-cols-2 gap-3" : "grid"}`}>
          {mode === "edit" && (
            <Button type="button" onClick={() => setConfirmCancel(true)} variant="outline" className="h-11 rounded-lg border-[1.5px] border-[#EF4444] bg-transparent text-sm font-semibold text-[#EF4444]">
              Cancelar
            </Button>
          )}
          <Button type="submit" disabled={loading} className="h-11 w-full rounded-lg bg-[#22C55E] text-sm font-semibold text-white hover:bg-[#16A34A] disabled:cursor-not-allowed disabled:opacity-60">
            {mode === "create" ? "Criar" : "Confirmar"}
          </Button>
        </div>

        <ConfirmDialog
          open={confirmCancel}
          title="CANCELAR ATIVIDADE?"
          description="A atividade será cancelada e não ficará mais disponível para participantes."
          confirmLabel="Cancelar"
          loading={loading}
          onCancel={() => setConfirmCancel(false)}
          onConfirm={cancelActivity}
        />
      </form>
    </div>
  );
}
