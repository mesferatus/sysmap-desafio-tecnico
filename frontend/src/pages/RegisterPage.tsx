import { Eye, EyeOff } from "lucide-react";
import { useState, type FocusEvent, type FormEvent } from "react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { AuthLayout } from "@/pages/AuthLayout";
import { formatCPF, isValidCPF } from "@/utils/cpf";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface RegisterForm {
  name: string;
  cpf: string;
  email: string;
  password: string;
}

interface RegisterErrors {
  name?: string;
  cpf?: string;
  email?: string;
  password?: string;
}

interface FieldProps {
  label: string;
  name: keyof RegisterForm;
  type?: string;
  value: string;
  placeholder: string;
  error?: string;
  disabled?: boolean;
  onBlur: (event: FocusEvent<HTMLInputElement>) => void;
  onChange: (value: string) => void;
}

function validateField(name: keyof RegisterErrors, value: string): string {
  if (name === "name" && !value.trim()) return "Nome é obrigatório";
  if (name === "cpf" && !isValidCPF(value)) return "CPF inválido";
  if (name === "email" && (!value || !EMAIL_REGEX.test(value))) return "Preencha o campo com seu e-mail!";
  if (name === "password" && value.length < 6) return "A senha deve ter no mínimo 6 caracteres";

  return "";
}

function Field({ label, name, type = "text", value, placeholder, error, disabled = false, onBlur, onChange }: FieldProps) {
  return (
    <div>
      <label htmlFor={`register-${name}`} className={`mb-1.5 block text-sm font-medium leading-5 ${error ? "text-[#EF4444]" : "text-[#171717]"}`}>
        {label}
      </label>
      <input
        name={name}
        id={`register-${name}`}
        type={type}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        className={`h-14 w-full rounded-lg border px-5 text-sm text-[#171717] outline-none placeholder:text-[#A3A3A3] focus:border-[#737373] disabled:cursor-not-allowed disabled:bg-[#F5F5F5] disabled:text-[#A3A3A3] ${error ? "border-[#EF4444]" : "border-[#E5E5E5]"}`}
      />
      {error && <p className="mt-1 text-xs text-[#EF4444]">{error}</p>}
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState<RegisterForm>({ name: "", cpf: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(field: keyof RegisterForm, value: string) {
    setForm((current) => ({ ...current, [field]: field === "cpf" ? formatCPF(value) : value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    const name = event.target.name as keyof RegisterErrors;
    setErrors((current) => ({ ...current, [name]: validateField(name, event.target.value) }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const nextErrors: RegisterErrors = {
      name: validateField("name", form.name),
      cpf: validateField("cpf", form.cpf),
      email: validateField("email", form.email),
      password: validateField("password", form.password),
    };

    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setLoading(true);
    setApiError("");

    try {
      await register(form);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Não foi possível cadastrar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout variant="register">
      <div>
        <h1 className="font-heading text-[32px] font-normal uppercase leading-9 text-[#171717]">CRIE SUA CONTA</h1>
        <p className="mt-2 text-sm leading-5 text-[#737373]">
          Cadastre-se para encontrar parceiros de treino e começar a se exercitar ao ar livre. Vamos juntos! 💪
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
        <div className="space-y-4">
          <Field
            label="Nome completo *"
            name="name"
            value={form.name}
            placeholder="Ex.: João Silva"
            error={errors.name}
            onBlur={handleBlur}
            onChange={(value) => handleChange("name", value)}
          />
          <Field
            label="CPF *"
            name="cpf"
            value={form.cpf}
            placeholder="Ex.: 123.456.789-01"
            error={errors.cpf}
            onBlur={handleBlur}
            onChange={(value) => handleChange("cpf", value)}
          />
          <Field
            label="E-mail *"
            name="email"
            type="email"
            value={form.email}
            placeholder="Ex.: joao@email.com"
            error={errors.email}
            onBlur={handleBlur}
            onChange={(value) => handleChange("email", value)}
          />

          <div>
            <label htmlFor="register-password" className={`mb-1.5 block text-sm font-medium leading-5 ${errors.password ? "text-[#EF4444]" : "text-[#171717]"}`}>
              Senha *
            </label>
            <div className="relative">
              <input
                name="password"
                id="register-password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(event) => handleChange("password", event.target.value)}
                onBlur={handleBlur}
                placeholder="Ex.: joao123"
                className={`h-14 w-full rounded-lg border px-5 pr-12 text-sm text-[#171717] outline-none placeholder:text-[#A3A3A3] focus:border-[#737373] ${errors.password ? "border-[#EF4444]" : "border-[#E5E5E5]"}`}
              />
              <button
                type="button"
                aria-label={showPassword ? "Esconder senha" : "Exibir senha"}
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A3A3A3] hover:text-[#737373]"
              >
                {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-xs text-[#EF4444]">{errors.password}</p>}
          </div>
        </div>

        <Button type="submit" disabled={loading} className="h-12 w-full rounded-lg bg-[#22C55E] text-sm font-semibold text-white hover:bg-[#16A34A] disabled:cursor-not-allowed disabled:opacity-60">
          Cadastrar
        </Button>
        {apiError && <p className="text-center text-xs text-[#EF4444]">{apiError}</p>}
      </form>

      <p className="text-center text-sm text-[#737373]">
        Já tem uma conta?{" "}
        <Link to="/login" className="font-semibold text-[#22C55E]">
          Faça login
        </Link>
      </p>
    </AuthLayout>
  );
}
