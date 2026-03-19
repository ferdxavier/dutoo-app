// utils/passageiroUtils.ts

import type { PassengerResponse } from "@dutoo/core";

export interface PassageiroStats {
  total: number;
  criancas: number;
}

export const calcularPassageiroStats = (
  passageiros: PassengerResponse[],
): PassageiroStats => {
  // Garantia de que sempre teremos um array para trabalhar
  const lista = passageiros || [];

  return {
    total: lista.length,
    criancas: lista.filter(
      (p) =>
        p.criancaColo?.toUpperCase() === "SIM" ||
        p.nome?.toUpperCase().includes("(C)"),
    ).length,
  };
};
