// src/services/IAnttService.ts
import type {
  BusCity,
  BusPassagensResponse,
  HealthCheckResponse,
  OperationStatementItem,
  OperationStatementResponse,
  PixPaymentRequest,
  PixPaymentResponse,
  ServiceResponse,
  StatementFilters,
  StatementResponse,
  UserCreateRequest,
  UserResponseToFrontend,
  UserUpdateRequest,
} from "@dutoo/core";
import type { IService } from "./IService";

export interface IGeneralService extends IService {
  // Inteligência Artificial
  extrairPassageirosIA(
    texto?: string,
    arquivos?: { base64: string; mimeType: string }[],
  ): Promise<ServiceResponse<any>>;

  updateUser(
    payload: UserUpdateRequest,
  ): Promise<ServiceResponse<UserResponseToFrontend>>;

  flushUserCache: (
    userId: string,
  ) => Promise<ServiceResponse<{ success: boolean; message: string }>>;

  registerUser(
    payload: UserCreateRequest,
  ): Promise<ServiceResponse<UserResponseToFrontend>>;

  updateAppPassword: (
    currentPassRaw: string,
    newPassRaw: string,
  ) => Promise<ServiceResponse<{ success: boolean; message: string }>>;

  forgotPassword: (
    email: string,
  ) => Promise<ServiceResponse<{ success: boolean; message: string }>>;

  completeTour(pageKey: string): Promise<ServiceResponse<{ success: boolean }>>;

  /**
   * Obtém o extrato de créditos do usuário logado
   * @param page Número da página para paginação
   * @param limit Quantidade de registros por página
   * @param filters Filtros opcionais de tipo e data
   */
  getStatement(
    page?: number,
    limit?: number,
    filters?: StatementFilters,
  ): Promise<ServiceResponse<StatementResponse>>;

  // No arquivo IAnttService.ts, dentro da interface IAnttService:
  generatePixPayment(
    payload: PixPaymentRequest,
  ): Promise<ServiceResponse<PixPaymentResponse>>;

  checkPaymentStatus(
    transactionId: string,
  ): Promise<ServiceResponse<{ status: string }>>;

  getOperationsStatement(
    page: number,
    limit: number,
    filters: {
      from?: string;
      to?: string;
      placa?: string | string[]; // <--- Deve aceitar array aqui
      gerencial?: boolean;
    },
  ): Promise<ServiceResponse<OperationStatementResponse>>;
  /**
   * Busca sugestões de cidades/rodoviárias (ClickBus)
   */
  buscarCidades(nomeCidade: string): Promise<ServiceResponse<BusCity[]>>;

  /**
   * Busca opções de passagens (ClickBus)
   */
  buscarPassagens(
    origemSlug: string,
    destinoSlug: string,
    data: string,
  ): Promise<ServiceResponse<BusPassagensResponse>>;

  sincronizarMovimentacao(
    placa: string,
    numSolicitacao: string,
    tipo?: string,
  ): Promise<ServiceResponse<OperationStatementItem>>;

  // Monitoramento
  healthCheck(): Promise<HealthCheckResponse>;
}
