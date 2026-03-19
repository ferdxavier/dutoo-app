import type { PassengerResponse } from "@dutoo/core";

export interface ValidacaoColoResult {
  isValid: boolean;
  message: string;
  detalhes: {
    criancasColo: number;
    pagantes: number;
  };
}

/**
 * Valida se a quantidade de crianças de colo não excede a de passageiros pagantes (não colo).
 * @param passageiros Lista de passageiros proveniente da API
 * @returns { isValid: boolean, message: string }
 */
export const validarProporcaoCriancasColo = (
  passageiros: PassengerResponse[],
): ValidacaoColoResult => {
  // Contabiliza os dois grupos
  const contagem = passageiros.reduce(
    (acc, p) => {
      if (p.criancaColo === "SIM") {
        acc.criancasColo++;
      } else {
        acc.pagantes++;
      }
      return acc;
    },
    { criancasColo: 0, pagantes: 0 },
  );

  const isValid = contagem.criancasColo <= contagem.pagantes;

  return {
    isValid,
    message: isValid
      ? "Validação concluída com sucesso."
      : `Atenção: Existem ${contagem.criancasColo} crianças de colo para apenas ${contagem.pagantes} acompanhantes. A quantidade de crianças de colo não pode ser superior à de passageiros pagantes.`,
    detalhes: contagem,
  };
};
