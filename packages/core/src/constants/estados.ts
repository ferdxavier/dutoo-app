export type UF =
  | "AC"
  | "AL"
  | "AP"
  | "AM"
  | "BA"
  | "CE"
  | "DF"
  | "ES"
  | "GO"
  | "MA"
  | "MT"
  | "MS"
  | "MG"
  | "PA"
  | "PB"
  | "PR"
  | "PE"
  | "PI"
  | "RJ"
  | "RN"
  | "RS"
  | "RO"
  | "RR"
  | "SC"
  | "SP"
  | "SE"
  | "TO";

export interface EstadoInfo {
  sigla: UF;
  nome: string;
}

/**
 * Mapeamento Oficial IBGE (Código de 2 dígitos)
 */
export const MAPA_IBGE: Record<number, EstadoInfo> = {
  11: { sigla: "RO", nome: "Rondônia" },
  12: { sigla: "AC", nome: "Acre" },
  13: { sigla: "AM", nome: "Amazonas" },
  14: { sigla: "RR", nome: "Roraima" },
  15: { sigla: "PA", nome: "Pará" },
  16: { sigla: "AP", nome: "Amapá" },
  17: { sigla: "TO", nome: "Tocantins" },
  21: { sigla: "MA", nome: "Maranhão" },
  22: { sigla: "PI", nome: "Piauí" },
  23: { sigla: "CE", nome: "Ceará" },
  24: { sigla: "RN", nome: "Rio Grande do Norte" },
  25: { sigla: "PB", nome: "Paraíba" },
  26: { sigla: "PE", nome: "Pernambuco" },
  27: { sigla: "AL", nome: "Alagoas" },
  28: { sigla: "SE", nome: "Sergipe" },
  29: { sigla: "BA", nome: "Bahia" },
  31: { sigla: "MG", nome: "Minas Gerais" },
  32: { sigla: "ES", nome: "Espírito Santo" },
  33: { sigla: "RJ", nome: "Rio de Janeiro" },
  35: { sigla: "SP", nome: "São Paulo" },
  41: { sigla: "PR", nome: "Paraná" },
  42: { sigla: "SC", nome: "Santa Catarina" },
  43: { sigla: "RS", nome: "Rio Grande do Sul" },
  50: { sigla: "MS", nome: "Mato Grosso do Sul" },
  51: { sigla: "MT", nome: "Mato Grosso" },
  52: { sigla: "GO", nome: "Goiás" },
  53: { sigla: "DF", nome: "Distrito Federal" },
} as const;

/**
 * Retorna a Sigla (ex: 'SP') a partir do código IBGE
 */
export const getSiglaByCodigo = (
  codigo: number | string | undefined,
): UF | null => {
  if (!codigo) return null;
  const cod = typeof codigo === "string" ? parseInt(codigo) : codigo;
  return MAPA_IBGE[cod]?.sigla || null;
};

/**
 * Retorna o objeto completo (Sigla e Nome)
 */
export const getEstadoByCodigo = (
  codigo: number | string,
): EstadoInfo | null => {
  const cod = typeof codigo === "string" ? parseInt(codigo) : codigo;
  return MAPA_IBGE[cod] || null;
};

/**
 * Retorna o Código IBGE a partir da sigla
 */
export const getCodigoBySigla = (sigla: string): number | null => {
  const s = sigla.toUpperCase().trim();
  const entry = Object.entries(MAPA_IBGE).find(
    ([_, value]) => value.sigla === s,
  );
  return entry ? Number(entry[0]) : null;
};
