export const MAPA_UFS: Record<string, string> = {
  "11": "RO",
  "12": "AC",
  "13": "AM",
  "14": "RR",
  "15": "PA",
  "16": "AP",
  "17": "TO",
  "21": "MA",
  "22": "PI",
  "23": "CE",
  "24": "RN",
  "25": "PB",
  "26": "PE",
  "27": "AL",
  "28": "SE",
  "29": "BA",
  "31": "MG",
  "32": "ES",
  "33": "RJ",
  "35": "SP",
  "41": "PR",
  "42": "SC",
  "43": "RS",
  "50": "MS",
  "51": "MT",
  "52": "GO",
  "53": "DF",
};

export interface Municipio {
  codigo: string; // Ex: "3106200" (Código completo)
  codigoCurto: string; // Ex: "06200" (Como vem no seu log)
  municipio: string; // Ex: "BELO HORIZONTE"
  uf: string; // Ex: "MG"
}
export interface RegiaoIBGE {
  id: number;
  sigla: string;
  nome: string;
}

export interface EstadoIBGE {
  id: number;
  sigla: string;
  nome: string;
  regiao: RegiaoIBGE;
}

export interface MunicipioIBGE {
  id: number;
  nome: string;
}
