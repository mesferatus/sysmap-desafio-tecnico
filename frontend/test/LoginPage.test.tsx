import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LoginPage } from "@/pages/LoginPage";

const authMock = vi.hoisted(() => ({
  login: vi.fn(),
}));

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({
    login: authMock.login,
  }),
}));

function renderLogin() {
  return render(
    <BrowserRouter>
      <LoginPage />
    </BrowserRouter>,
  );
}

describe("LoginPage", () => {
  beforeEach(() => {
    authMock.login.mockReset();
  });

  it("exibe erro para e-mail inválido", () => {
    renderLogin();
    const email = screen.getByLabelText("E-mail *");

    fireEvent.change(email, { target: { value: "email-invalido" } });
    fireEvent.blur(email);

    expect(screen.getByText("Preencha o campo com seu e-mail!")).toBeInTheDocument();
  });

  it("exibe erro para senha < 6 caracteres", async () => {
    const user = userEvent.setup();
    renderLogin();
    const password = screen.getByLabelText("Senha *");

    await user.type(password, "123");
    await user.tab();

    expect(screen.getByText("A senha deve ter no mínimo 6 caracteres")).toBeInTheDocument();
  });

  it("não submete com campos vazios", async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(screen.getByText("Preencha o campo com seu e-mail!")).toBeInTheDocument();
    expect(screen.getByText("A senha deve ter no mínimo 6 caracteres")).toBeInTheDocument();
  });

  it("toggle eye altera type do input password para text", async () => {
    const user = userEvent.setup();
    renderLogin();
    const password = screen.getByLabelText("Senha *");

    expect(password).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: "Exibir senha" }));

    expect(password).toHaveAttribute("type", "text");
  });

  it("desabilita o submit enquanto o login aguarda resposta", async () => {
    const user = userEvent.setup();
    authMock.login.mockReturnValue(new Promise(() => undefined));
    renderLogin();

    await user.type(screen.getByLabelText("E-mail *"), "joao@email.com");
    await user.type(screen.getByLabelText("Senha *"), "joao123");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(screen.getByRole("button", { name: "Entrar" })).toBeDisabled();
  });
});
