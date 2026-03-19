import { z } from "zod";

// --- Definição de Tipos para uso global ---
export type LogTipo = "entrada" | "saida";
export type LogCategoria = "bonus" | "recarga_pix" | "uso_sistema";

// 1. Interfaces e Tipos de Resposta
export interface ICreditsLog {
  id: string;
  tipo: LogTipo; // Tipo curto e reutilizável
  categoria: LogCategoria; // Tipo curto e reutilizável
  quantidadeCreditos: number;
  valorFinanceiro: number;
  saldoResultante: number;
  descricao: string;
  created: string;
  operacaoId?: string;
}

export interface StatementFilters {
  tipo?: "entrada" | "saida";
  from?: string; // YYYY-MM-DD
  to?: string; // YYYY-MM-DD
}

export interface StatementResponse {
  items: any[]; // Idealmente, defina uma interface CreditsLogRecord
  page: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
}

// 2. Schemas do Zod (Regras para o Sistema)
export const CreditsLogSchema = z.object({
  tipo: z.enum(["entrada", "saida"]),
  categoria: z.enum(["bonus", "recarga_pix", "uso_sistema"]),
  quantidadeCreditos: z.number(),
  valorFinanceiro: z.number().default(0),
  saldoResultante: z.number(),
  descricao: z.string().trim().min(1, "Descrição é obrigatória"),
  empresa: z.string().min(1, "ID da empresa é obrigatório"),
  operationId: z.string().optional(),
  transactionId: z.string().optional(),
});

// 3. Tipos Inferidos
export type CreditsLogCreateRequest = z.infer<typeof CreditsLogSchema>;
export type CreditsLogResponse = ICreditsLog;

// 4. Mapper (Normalização e Persistência)
export const CreditsLogMapper = {
  // Converte o que vem do Banco para a Interface
  toCreditLog(record: any): ICreditsLog {
    return {
      id: record.id,
      tipo: record.tipo as LogTipo,
      categoria: record.categoria as LogCategoria,
      quantidadeCreditos: record.quantidadeCreditos,
      valorFinanceiro: record.valorFinanceiro,
      saldoResultante: record.saldoResultante,
      descricao: record.descricao,
      created: record.created,
      operacaoId: record.operationId || record.operacaoId,
    };
  },

  // Prepara os dados para o Create no Banco
  toDatabaseCreate(data: CreditsLogCreateRequest) {
    return {
      tipo: data.tipo,
      categoria: data.categoria,
      quantidadeCreditos: data.quantidadeCreditos,
      valorFinanceiro: data.valorFinanceiro,
      saldoResultante: data.saldoResultante,
      descricao: data.descricao,
      empresa: data.empresa,
      operationId: data.operationId,
      transactionId: data.transactionId,
    };
  },

  toDatabaseUpdate(data: Partial<CreditsLogCreateRequest>) {
    return { ...data };
  },
};
