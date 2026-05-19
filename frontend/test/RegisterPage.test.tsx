import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { RegisterPage } from "@/pages/RegisterPage";

const authMock = vi.hoisted(() => ({
  register: vi.fn(),
}));

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({
    register: authMock.register,
  }),
}));

function renderRegister() {
  return render(
    <BrowserRouter>
      <RegisterPage />
    </BrowserRouter>,
  );
}

describe("RegisterPage", () => {
  beforeEach(() => {
    authMock.register.mockReset();
  });

  it("renderiza os campos principais de cadastro", () => {
    renderRegister();

    expect(screen.getByLabelText("Nome completo *")).toBeInTheDocument();
    expect(screen.getByLabelText("CPF *")).toBeInTheDocument();
    expect(screen.getByLabelText("E-mail *")).toBeInTheDocument();
    expect(screen.getByLabelText("Senha *")).toBeInTheDocument();
  });

  it("valida CPF, e-mail e senha antes de enviar", () => {
    renderRegister();

    fireEvent.change(screen.getByLabelText("Nome completo *"), { target: { value: "Joao Silva" } });
    fireEvent.change(screen.getByLabelText("CPF *"), { target: { value: "12345678900" } });
    fireEvent.change(screen.getByLabelText("E-mail *"), { target: { value: "email-invalido" } });
    fireEvent.change(screen.getByLabelText("Senha *"), { target: { value: "123" } });
    fireEvent.click(screen.getByRole("button", { name: "Cadastrar" }));

    expect(screen.getByText("CPF inválido")).toBeInTheDocument();
    expect(screen.getByText("Preencha o campo com seu e-mail!")).toBeInTheDocument();
    expect(screen.getByText("A senha deve ter no mínimo 6 caracteres")).toBeInTheDocument();
    expect(authMock.register).not.toHaveBeenCalled();
  });

  it("toggle eye altera type do input password para text", async () => {
    const user = userEvent.setup();
    renderRegister();
    const password = screen.getByLabelText("Senha *");

    expect(password).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: "Exibir senha" }));

    expect(password).toHaveAttribute("type", "text");
  });
});
