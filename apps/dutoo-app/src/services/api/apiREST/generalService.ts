import type {
  BusCity,
  BusPassagensResponse,
  CreditsFilters,
  HealthCheckResponse,
  OperationFilters,
  OperationStatementItem,
  OperationStatementResponse,
  PixPaymentRequest,
  PixPaymentResponse,
  UserCreateRequest,
  UserResponseToFrontend,
  UserUpdateRequest,
} from "@dutoo/core";
import type { IGeneralService } from "../IGeneralService";
import api from "./apiClient";
import GenericService from "./genericServer";

const GeneralService: IGeneralService = {
  ...GenericService,

  flushUserCache: async (userId: string) => {
    return GeneralService._handleRequest(api.post(`/users/${userId}/flush`));
  },

  registerUser: async (payload: UserCreateRequest) => {
    const encrypted = GeneralService._encryptRSA(payload.password);
    if (!encrypted)
      return {
        success: false,
        data: null,
        error: "Falha na proteção",
        code: "CRYPTO_ERROR",
      };
    return GeneralService._handleRequest<UserResponseToFrontend>(
      api.post("/auth/register", {
        ...payload,
        password: encrypted,
        passwordConfirm: encrypted,
      }),
    );
  },

  forgotPassword: async (email: string) => {
    return GeneralService._handleRequest(
      api.post("/auth/forgot-password", { email }),
    );
  },

  updateUser: async (payload: UserUpdateRequest) => {
    if (payload.anttpw) {
      const encrypted = GeneralService._encryptRSA(payload.anttpw);
      if (encrypted) payload.anttpw = encrypted;
    }
    return GeneralService._handleRequest<UserResponseToFrontend>(
      api.put(`/profile`, payload),
    );
  },

  updateAppPassword: async (currentPassRaw: string, newPassRaw: string) => {
    const encryptedCurrent = GeneralService._encryptRSA(currentPassRaw);
    const encryptedNew = GeneralService._encryptRSA(newPassRaw);
    if (!encryptedCurrent || !encryptedNew)
      return {
        success: false,
        data: null,
        error: "Falha RSA",
        code: "CRYPTO_ERROR",
      };
    return GeneralService._handleRequest(
      api.post("/profile/update-password", {
        currentPassword: encryptedCurrent,
        newPassword: encryptedNew,
      }),
    );
  },

  completeTour: async (pageKey: string) => {
    return GeneralService._handleRequest(
      api.post(`/profile/complete-tour/${pageKey}`),
    );
  },

  // --- MÓDULO: VIAGENS (Prefixos: /trips, /workers) ---

  healthCheck: async (): Promise<HealthCheckResponse> => {
    try {
      const response = await api.get("/health", { timeout: 5000 });
      const isOnline = response.data && response.data.status === "online";
      return {
        success: isOnline,
        status: isOnline ? "online" : "offline",
        diagnostic: isOnline ? "Operacional" : "Instável",
        code: response.status,
      };
    } catch (error: any) {
      return {
        success: false,
        status: "offline",
        diagnostic: "Erro de conexão",
        code: error.code,
      };
    }
  },

  extrairPassageirosIA: async (
    texto?: string,
    arquivos?: { base64: string; mimeType: string }[],
  ) => {
    return GeneralService._handleRequest(
      api.post(
        "/passengers/ia-extract",
        { texto, arquivos },
        { timeout: 240000 },
      ),
    );
  },

  // --- MÓDULO: FINANCEIRO (Prefixos: /payments, /credits) ---

  generatePixPayment: async (payload: PixPaymentRequest) => {
    return GeneralService._handleRequest<PixPaymentResponse>(
      api.post("/payments/pix", payload),
    );
  },

  checkPaymentStatus: async (transactionId: string) => {
    return GeneralService._handleRequest<{
      success: boolean;
      status: "approved" | "pending";
      amount?: number;
    }>(api.get(`/payments/status/${transactionId}`));
  },

  getStatement: async (page = 1, limit = 20, filters: CreditsFilters) => {
    return GeneralService._handleRequest(
      api.get("/credits/statement", { params: { page, limit, ...filters } }),
    );
  },

  getOperationsStatement: async (
    page = 1,
    limit = 10,
    filters: OperationFilters,
  ) => {
    // Usamos URLSearchParams para garantir que múltiplas placas virem múltiplos parâmetros na URL
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    if (filters.from) params.append("from", filters.from);
    if (filters.to) params.append("to", filters.to);
    if (filters.gerencial !== undefined)
      params.append("gerencial", String(filters.gerencial));

    // Lógica das placas restaurada:
    if (filters.placa) {
      const placasArray = Array.isArray(filters.placa)
        ? filters.placa
        : [filters.placa];
      placasArray.forEach((p) => p.trim() && params.append("placa", p.trim()));
    }

    return GeneralService._handleRequest<OperationStatementResponse>(
      api.get("/credits/operations-statement", { params }),
    );
  },

  /**
   * Busca sugestões de cidades/rodoviárias baseadas em um termo.
   * Retorna um array puro de BusCity que o _handleRequest converterá em ServiceResponse.
   */
  buscarCidades: async (nomeCidade: string) => {
    return GeneralService._handleRequest<BusCity[]>(
      api.get(`/api/indexar-cidade/${encodeURIComponent(nomeCidade)}`),
    );
  },

  /**
   * Busca opções de passagens entre dois slugs em uma data específica.
   * Retorna o objeto BusPassagensResponse completo.
   */
  buscarPassagens: async (
    origemSlug: string,
    destinoSlug: string,
    data: string,
  ) => {
    return GeneralService._handleRequest<BusPassagensResponse>(
      api.get("/api/buscar-passagens", {
        params: {
          origemSlug,
          destinoSlug,
          data,
        },
      }),
    );
  },

  /**
   * Sincroniza o status de uma viagem específica entre ANTT e o banco local.
   * Chama a rota /sync-moviment-per-user
   */
  sincronizarMovimentacao: async (
    placa: string,
    numSolicitacao: string,
    tipo: string = "1",
  ) => {
    return GeneralService._handleRequest<OperationStatementItem>(
      api.post("/trips/sync-moviment-per-user", {
        placa,
        numSolicitacao,
        tipo,
      }),
    );
  },
};

export default GeneralService;
