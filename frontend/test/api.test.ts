import { afterEach, describe, expect, it, vi } from "vitest";

import { mapParticipant } from "@/api/activities";
import { usersApi } from "@/api/users";

function jsonResponse(body: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { "Content-Type": "application/json" },
  });
}

describe("API adapters", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("preserva o id da inscrição ao mapear participantes", () => {
    const participant = mapParticipant({
      id: "subscription-123",
      userId: "user-456",
      name: "João",
      avatar: "avatar.jpg",
      subscriptionStatus: "WAITING",
      confirmedAt: undefined,
    });

    expect(participant.id).toBe("subscription-123");
    expect(participant.userId).toBe("user-456");
    expect(participant.status).toBe("PENDING");
  });

  it("edita perfil usando /user/update e salva preferências no endpoint próprio", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      jsonResponse({ id: "1", name: "João", email: "joao@email.com", cpf: "123", xp: 0, level: 1 }),
    ).mockResolvedValueOnce(jsonResponse({ message: "Preferências atualizadas com sucesso." }));

    await usersApi.updateMe({
      name: "João",
      email: "joao@email.com",
      preferences: ["type-1", "type-2"],
    });

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "http://localhost:3000/user/update",
      expect.objectContaining({
        method: "PUT",
        body: JSON.stringify({ name: "João", email: "joao@email.com" }),
      }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "http://localhost:3000/user/preferences/define",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify(["type-1", "type-2"]),
      }),
    );
  });

  it("busca preferências do usuário no backend e retorna apenas os ids dos tipos", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(jsonResponse([
      { typeId: "futebol-id", typeName: "Futebol" },
      { typeId: "volei-id", typeName: "Vôlei" },
    ]));

    await expect(usersApi.getPreferences()).resolves.toEqual(["futebol-id", "volei-id"]);
  });
});
