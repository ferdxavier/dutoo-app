import { z } from "zod";
import type { ManifestSituacao } from "./antt/solicitacao.js";
import { CreditsLogMapper, type ICreditsLog } from "./creditsLog.entity.js";

// --- Definição de Tipos para uso em todo o sistema ---
export type ManifestStatus =
  | "aguardando_confirmacao"
  | "estornado"
  | "confirmado"
  | "cancelado_antt";

// --- 1. Schemas do Zod (Regras de Negócio e Filtros) ---
export const ManifestOperationSchema = z.object({
  numSolicitacao: z.string().trim().min(1),
  placa: z.string().trim().toUpperCase(),
  empresa: z.string().min(1), // Relation ID

  status: z
    .enum([
      "aguardando_confirmacao",
      "estornado",
      "confirmado",
      "cancelado_antt",
    ])
    .default("aguardando_confirmacao"),

  tipo: z.enum(["1", "5"]).default("1"),

  situacao: z
    .enum(["pendente", "emitida", "cancelada", "autorizada", "em_aprovacao"])
    .default("pendente"),

  dataViagem: z.string().optional(),
  jsonPassageiros: z.array(z.any()).optional(),
  metodoFinalizacao: z.string().optional(),
});

export const ManifestOperationUpdateSchema =
  ManifestOperationSchema.partial().extend({
    lastLogErro: z.string().optional(),
    lastTrySync: z.string().optional(),
  });

export const OperationFiltersSchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
  placa: z.union([z.string(), z.array(z.string())]).optional(),
  gerencial: z
    .preprocess((val) => val === "true", z.boolean())
    .optional()
    .default(false),
  userId: z.string().optional(),
});

export const CreditsFiltersSchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
  // Adicionando o campo tipo com validação estrita
  tipo: z.enum(["entrada", "saida"]).optional(),
  gerencial: z
    .preprocess((val) => val === "true", z.boolean())
    .optional()
    .default(false),
  userId: z.string().optional(),
});

// --- 2. Interfaces de Resposta (Tipadas com os tipos globais) ---
export interface OperationStatementItem {
  id: string;
  numSolicitacao: string;
  placa: string;
  cnpj: string;
  created: string;
  updated: string;
  status: ManifestStatus; // Refatorado
  situacao: ManifestSituacao; // Refatorado
  dataViagem: string;
  metodoFinalizacao: string;
  logs: ICreditsLog[];
}

export interface OperationStatementResponse {
  items: OperationStatementItem[];
  page: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
}

// --- 3. Tipos Inferidos ---
export type ManifestOperationCreateRequest = z.infer<
  typeof ManifestOperationSchema
>;
export type ManifestOperationUpdateRequest = z.infer<
  typeof ManifestOperationUpdateSchema
>;
export type OperationFilters = z.infer<typeof OperationFiltersSchema>;

export type CreditsFilters = z.infer<typeof CreditsFiltersSchema>;

// --- 4. Mapper Unificado ---
export const ManifestOperationMapper = {
  // Sistema -> Banco (Create)
  toDatabaseCreate(data: ManifestOperationCreateRequest) {
    const agora = new Date();
    const hojeFormatado = agora.toISOString().replace("T", " ").split(".")[0];

    return {
      numSolicitacao: data.numSolicitacao,
      placa: data.placa,
      empresa: data.empresa,
      status: data.status,
      tipo: data.tipo,
      dataViagem: data.dataViagem || hojeFormatado,
      jsonPassageiros: data.jsonPassageiros,
      situacao: data.situacao,
      metodoFinalizacao: data.metodoFinalizacao,
    };
  },

  // Sistema -> Banco (Update)
  toDatabaseUpdate(data: ManifestOperationUpdateRequest) {
    return { ...data };
  },

  // Banco -> Resposta (Item do Extrato)
  toStatementItem(op: any, rawLogs: any[] = []): OperationStatementItem {
    return {
      id: op.id,
      numSolicitacao: op.numSolicitacao,
      placa: op.placa,
      cnpj: op.cnpj,
      created: op.created,
      updated: op.updated,
      status: op.status as ManifestStatus,
      situacao: op.situacao as ManifestSituacao,
      dataViagem: op.dataViagem,
      metodoFinalizacao: op.metodoFinalizacao || "n/a",
      logs: Array.isArray(rawLogs)
        ? rawLogs.map((log) => CreditsLogMapper.toCreditLog(log))
        : [],
    };
  },

  // Resposta Paginada
  toPaginatedResponse(
    opsList: any,
    itemsWithLogs: OperationStatementItem[],
  ): OperationStatementResponse {
    return {
      items: itemsWithLogs,
      page: opsList.page,
      perPage: opsList.perPage,
      totalItems: opsList.totalItems,
      totalPages: opsList.totalPages,
    };
  },
};
