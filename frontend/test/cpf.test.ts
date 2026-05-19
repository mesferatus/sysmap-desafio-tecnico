import { describe, expect, it } from "vitest";

import { isValidCPF } from "@/utils/cpf";

describe("isValidCPF", () => {
  it("false para dígitos todos iguais", () => {
    expect(isValidCPF("111.111.111-11")).toBe(false);
  });

  it("false para dígito verificador errado", () => {
    expect(isValidCPF("123.456.789-00")).toBe(false);
  });

  it("true para CPF válido com máscara", () => {
    expect(isValidCPF("529.982.247-25")).toBe(true);
  });

  it("true para CPF válido sem máscara", () => {
    expect(isValidCPF("52998224725")).toBe(true);
  });
});
