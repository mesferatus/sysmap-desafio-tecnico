import { describe, expect, it } from "vitest";

import { isWithin30Min } from "@/utils/time";

describe("isWithin30Min", () => {
  const now = new Date("2026-05-12T12:00:00.000Z").getTime();

  it("true quando a atividade começa em até 30 minutos", () => {
    expect(isWithin30Min("2026-05-12T12:30:00.000Z", now)).toBe(true);
  });

  it("false quando falta mais de 30 minutos", () => {
    expect(isWithin30Min("2026-05-12T12:31:00.000Z", now)).toBe(false);
  });

  it("false quando o horário já passou", () => {
    expect(isWithin30Min("2026-05-12T11:59:00.000Z", now)).toBe(false);
  });
});
