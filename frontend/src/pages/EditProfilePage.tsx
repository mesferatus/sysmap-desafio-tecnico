import { Camera, ChevronLeft, Eye, EyeOff, Trash2 } from "lucide-react";
import { useEffect, useState, type FocusEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import type { User } from "@/api/types";
import { usersApi } from "@/api/users";
import { ActivityTypeChip } from "@/components/activity/ActivityTypeChip";
import { Header } from "@/components/layout/Header";
import { ConfirmDialog } from "@/components/modals/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { useActivityTypes } from "@/hooks/useActivityTypes";
import { useAuth } from "@/hooks/useAuth";
import { formatCPF } from "@/utils/cpf";
import { asset, imageUrl } from "@/utils/formatters";
import { storage } from "@/utils/storage";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

interface EditProfileForm {
  name: string;
  cpf: string;
  email: string;
  password: string;
}

interface EditProfileErrors {
  name?: string;
  email?: string;
  password?: string;
  avatar?: string;
  preferences?: string;
}

interface FieldProps {
  label: string;
  name: keyof EditProfileForm;
  value: string;
  placeholder: string;
  type?: string;
  error?: string;
  disabled?: boolean;
  onBlur: (event: FocusEvent<HTMLInputElement>) => void;
  onChange: (value: string) => void;
}

function validateField(name: keyof EditProfileErrors, value: string): string {
  if (name === "name" && !value.trim()) return "Nome é obrigatório";
  if (name === "email" && (!value || !EMAIL_REGEX.test(value))) return "Preencha o campo com seu e-mail!";
  if (name === "password" && value && value.length < 6) return "A senha deve ter no mínimo 6 caracteres";

  return "";
}

function preferenceIdsFromUser(user: User): string[] {
  return (user.preferences ?? [])
    .map((preference) => (typeof preference === "string" ? preference : preference.id))
    .filter(Boolean);
}

function Field({ label, name, value, placeholder, type = "text", error, disabled = false, onBlur, onChange }: FieldProps) {
  const id = `edit-profile-${name}`;

  return (
    <div>
      <label htmlFor={id} className={`mb-1.5 block text-sm font-medium leading-5 ${error ? "text-[#EF4444]" : "text-[#171717]"}`}>
        {label}
      </label>
      <input
        id={id}
        name={name}
        value={value}
        type={type}
        placeholder={placeholder}
        disabled={disabled}
        onBlur={onBlur}
        onChange={(event) => onChange(event.target.value)}
        className={`h-11 w-full rounded-lg border px-3 text-sm text-[#171717] outline-none placeholder:text-[#A3A3A3] focus:border-[#737373] disabled:cursor-not-allowed disabled:bg-[#F5F5F5] disabled:text-[#A3A3A3] ${error ? "border-[#EF4444]" : "border-[#E5E5E5]"}`}
      />
      {error && <p className="mt-1 text-xs text-[#EF4444]">{error}</p>}
    </div>
  );
}

export function EditProfilePage() {
  const navigate = useNavigate();
  const { types } = useActivityTypes();
  const { user, updateUser, logout } = useAuth();
  const [form, setForm] = useState<EditProfileForm>({ name: "", cpf: "", email: "", password: "" });
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);
  const [avatar, setAvatar] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<EditProfileErrors>({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const preview = previewUrl || imageUrl(user?.avatar, "profile-avatar-default.png");

  useEffect(() => {
    async function loadUser() {
      const currentUser = await usersApi.me();
      const preferences = preferenceIdsFromUser(currentUser);

      updateUser(currentUser);
      setForm({ name: currentUser.name, cpf: formatCPF(currentUser.cpf), email: currentUser.email, password: "" });
      setSelectedPreferences(preferences.length ? preferences : storage.getPreferences() ?? []);
    }

    loadUser();
  }, [updateUser]);

  useEffect(() => {
    if (!avatar) {
      setPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(avatar);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [avatar]);

  function handleChange(field: keyof EditProfileForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  }

  function handleAvatarChange(file?: File) {
    if (!file) {
      setAvatar(null);
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setAvatar(null);
      setErrors((current) => ({ ...current, avatar: "A imagem deve ter no máximo 5MB" }));
      return;
    }

    setAvatar(file);
    setErrors((current) => ({ ...current, avatar: "" }));
  }

  function togglePreference(id: string) {
    setSelectedPreferences((current) =>
      current.includes(id) ? current.filter((selectedId) => selectedId !== id) : [...current, id],
    );
    setErrors((current) => ({ ...current, preferences: "" }));
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    const name = event.target.name as keyof EditProfileErrors;
    setErrors((current) => ({ ...current, [name]: validateField(name, event.target.value) }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const nextErrors: EditProfileErrors = {
      name: validateField("name", form.name),
      email: validateField("email", form.email),
      password: validateField("password", form.password),
      preferences: selectedPreferences.length ? "" : "Selecione pelo menos uma preferência",
    };

    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setLoading(true);
    setApiError("");

    try {
      const updatedUser = await usersApi.updateMe({
        name: form.name,
        email: form.email,
        password: form.password || undefined,
        avatar,
        preferences: selectedPreferences,
      });
      storage.setPreferences(selectedPreferences);
      updateUser(updatedUser);
      navigate("/perfil");
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Erro ao editar perfil");
    } finally {
      setLoading(false);
    }
  }

  async function deleteAccount() {
    setLoading(true);

    try {
      await usersApi.deleteMe();
      logout();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="mx-auto max-w-[400px] p-6">
        <Link to="/perfil" className="mb-8 flex items-center gap-1 text-sm text-[#404040] no-underline">
          <ChevronLeft className="size-4" /> Voltar para o perfil
        </Link>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <label htmlFor="edit-profile-avatar" className="relative mx-auto mb-6 block size-24 cursor-pointer">
            <img
              src={preview}
              alt={`Avatar de ${user?.name ?? "usuário"}`}
              loading="lazy"
              onError={(event) => {
                event.currentTarget.src = asset("profile-avatar-default.png");
              }}
              className="size-24 rounded-full border-[2.5px] border-[#22C55E] object-cover"
            />
            <span className="absolute bottom-0.5 right-0.5 flex size-7 items-center justify-center rounded-full border-[1.5px] border-[#E5E5E5] bg-white">
              <Camera className="size-3.5 text-[#404040]" />
            </span>
            <input id="edit-profile-avatar" type="file" accept="image/*" hidden onChange={(event) => handleAvatarChange(event.target.files?.[0])} />
          </label>

          {errors.avatar && <p className="-mt-4 text-center text-xs text-[#EF4444]">{errors.avatar}</p>}

          <Field label="Nome completo *" name="name" value={form.name} placeholder="Ex.: João Silva" error={errors.name} onBlur={handleBlur} onChange={(value) => handleChange("name", value)} />
          <Field label="CPF *" name="cpf" value={form.cpf} placeholder="Ex.: 123.456.789-01" disabled onBlur={handleBlur} onChange={() => undefined} />
          <Field label="E-mail *" name="email" type="email" value={form.email} placeholder="Ex.: joao@email.com" error={errors.email} onBlur={handleBlur} onChange={(value) => handleChange("email", value)} />

          <div>
            <label htmlFor="edit-profile-password" className={`mb-1.5 block text-sm font-medium leading-5 ${errors.password ? "text-[#EF4444]" : "text-[#171717]"}`}>
              Senha
            </label>
            <div className="relative">
              <input
                id="edit-profile-password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(event) => handleChange("password", event.target.value)}
                onBlur={handleBlur}
                placeholder="Deixe em branco para manter"
                className={`h-11 w-full rounded-lg border px-3 pr-11 text-sm text-[#171717] outline-none placeholder:text-[#A3A3A3] focus:border-[#737373] ${errors.password ? "border-[#EF4444]" : "border-[#E5E5E5]"}`}
              />
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A3A3A3]" aria-label="Alternar senha">
                {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-xs text-[#EF4444]">{errors.password}</p>}
          </div>

          <div>
            <label className={`mb-2 block text-sm font-medium leading-5 ${errors.preferences ? "text-[#EF4444]" : "text-[#171717]"}`}>
              Preferências *
            </label>
            <div className="flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none]">
              {types.map((type) => (
                <ActivityTypeChip key={type.id} type={type} selected={selectedPreferences.includes(type.id)} onClick={() => togglePreference(type.id)} />
              ))}
            </div>
            {errors.preferences && <p className="mt-1 text-xs text-[#EF4444]">{errors.preferences}</p>}
          </div>

          {apiError && <p className="text-center text-xs text-[#EF4444]">{apiError}</p>}

          <div className="mt-2 flex gap-3">
            <Button type="submit" disabled={loading} className="h-11 flex-1 rounded-lg bg-[#22C55E] text-sm font-semibold text-white hover:bg-[#16A34A] disabled:cursor-not-allowed disabled:opacity-60">
              Editar
            </Button>
            <Button type="button" onClick={() => navigate("/perfil")} variant="outline" className="h-11 flex-1 rounded-lg border-[#E5E5E5] bg-transparent text-sm text-[#404040]">
              Cancelar
            </Button>
          </div>

          <button type="button" onClick={() => setConfirmDelete(true)} className="mx-auto mt-4 flex items-center justify-center gap-1.5 border-none bg-transparent text-sm text-[#EF4444]">
            <Trash2 className="size-3.5" /> Desativar minha conta
          </button>
        </form>
      </main>

      <ConfirmDialog
        open={confirmDelete}
        title="TEM CERTEZA QUE DESEJA DESATIVAR SUA CONTA?"
        description="Ao desativar sua conta, todos os seus dados e histórico de atividades serão permanentemente removidos. Esta ação é irreversível e não poderá ser desfeita."
        confirmLabel="Desativar"
        loading={loading}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={deleteAccount}
      />
    </div>
  );
}
