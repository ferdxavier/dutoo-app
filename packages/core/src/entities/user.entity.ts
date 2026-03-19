import { cnpj as cnpjValidator } from "cpf-cnpj-validator";
import type { RecordModel } from "pocketbase";
import { z } from "zod";

// 1. Constantes de Validação
export const USER_VALIDATION = {
  PASSWORD_MIN_LENGTH: 8,
  ANTTPW_MIN_LENGTH: 3,
  ANTTPW_MAX_LENGTH: 20,
} as const;

// Novo Tipo para o Status do Tour
export interface UserTourStatus {
  dashboard: boolean;
  profile: boolean;
  manifest: boolean;
}

// 2. Schemas do Zod
export const UserCreateSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Nome deve ter no mínimo 3 caracteres")
      .max(60, "Nome deve ter no máximo 60 caracteres"),

    telefone: z
      .string()
      .trim()
      .transform((v) => v.replace(/\D/g, ""))
      .refine(
        (v) => v.length >= 10 && v.length <= 11,
        "Telefone deve ter 10 ou 11 dígitos",
      ),

    cnpj: z
      .string()
      .trim()
      .transform((v) => v.replace(/\D/g, ""))
      .refine((v) => v.length === 14, "CNPJ deve ter 14 números")
      .refine((v) => cnpjValidator.isValid(v), "CNPJ matemático inválido"),

    razao: z
      .string()
      .trim()
      .min(3, "Razão Social deve ter no mínimo 3 caracteres"),
    fantasia: z
      .string()
      .trim()
      .min(3, "Nome Fantasia deve ter no mínimo 3 caracteres"),
    email: z.string().trim().email("E-mail inválido"),

    password: z.string().min(1, "A senha é obrigatória"),
    passwordConfirm: z.string().min(1, "A confirmação de senha é obrigatória"),

    verified: z.boolean().optional().default(false),
    // Tour status padrão no create
    tourStatus: z.custom<UserTourStatus>().optional().default({
      dashboard: false, // false significa que ele AINDA PRECISA ver
      profile: false,
      manifest: false,
    }),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "As senhas não coincidem",
    path: ["passwordConfirm"],
  });

export const UserUpdateSchema = z.object({
  name: z.string().trim().min(3).optional(),
  telefone: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, ""))
    .optional(),
  razao: z.string().trim().optional(),
  fantasia: z.string().trim().optional(),
  placas: z.array(z.string().trim().toUpperCase()).optional(),
  anttpw: z.string().optional(),
  tourStatus: z.custom<Partial<UserTourStatus>>().optional(),
});

// 3. Tipos inferidos e Interseção com RecordModel
export type UserCreateRequest = z.infer<typeof UserCreateSchema>;
export type UserUpdateRequest = z.infer<typeof UserUpdateSchema>;

// Tipo mestre que une seus dados ao modelo do PocketBase
export type UserRecord = UserResponseToFrontend & RecordModel;

// 4. Tipos auxiliares
export type UserDatabaseCreateInput = ReturnType<
  typeof UserMapper.toDataBaseUserCreateRequest
>;
export type UserDatabaseUpdateInput = ReturnType<
  typeof UserMapper.toDataBaseUserUpdateRequest
>;
export type UserResponseToFrontend = ReturnType<typeof UserMapper.toFrontend>;
export type UserResponseToInternal = ReturnType<typeof UserMapper.toInternal>;

// 5. Mapper
export const UserMapper = {
  toDataBaseUserCreateRequest(data: UserCreateRequest) {
    return {
      name: data.name,
      telefone: data.telefone,
      cnpj: data.cnpj,
      razao: data.razao,
      fantasia: data.fantasia,
      email: data.email,
      password: data.passwordConfirm,
      passwordConfirm: data.passwordConfirm,
      verified: false,
      emailVisibility: true,
      credits: 0,
      // Default como solicitado: as flags de tour iniciam como "false" para exibir o guia
      tourStatus: {
        dashboard: false,
        profile: false,
        manifest: false,
      },
    };
  },

  toDataBaseUserUpdateRequest(data: UserUpdateRequest) {
    return {
      name: data.name,
      telefone: data.telefone,
      razao: data.razao,
      fantasia: data.fantasia,
      placas: data.placas,
      anttpw: data.anttpw,
      tourStatus: data.tourStatus,
    };
  },

  toFrontend(record: RecordModel) {
    return {
      id: record.id,
      email: record.email,
      name: record.name,
      cnpj: record.cnpj,
      telefone: record.telefone,
      credits: record.credits,
      razao: record.razao,
      fantasia: record.fantasia,
      complementaPassageiro: record.complementaPassageiro,
      placas: record.placas,
      verified: record.verified,
      // Incluído no frontend para o Joyride decidir se mostra ou não
      tourStatus: (record.tourStatus as UserTourStatus) || {
        dashboard: true,
        profile: true,
        manifest: true,
      },
    };
  },

  toInternal(record: RecordModel) {
    return {
      id: record.id,
      email: record.email,
      cnpj: record.cnpj,
      credits: record.credits,
      complementaPassageiro: record.complementaPassageiro,
      verified: record.verified,
      anttpw: record.anttpw,
      tourStatus: record.tourStatus as UserTourStatus,
    };
  },
};
