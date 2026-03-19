export type ProcessType = "ADD_PASSENGER" | "REMOVE_PASSENGER" | "SYNC_DATA";

export interface StatusProgresso {
  placa: string;
  solicitacao: string;
  processId: ProcessType;
  total: number;
  processados: number;
  porcentagem: string; // Ex: "25.50%"
  status: "processando" | "concluido" | "erro" | "not_found";
  vida: "ATIVA" | "VELHA" | "inexistente";
  lastUpdate: number;
}
