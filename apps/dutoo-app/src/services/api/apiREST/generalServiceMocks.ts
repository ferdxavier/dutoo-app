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
import type { IGeneralService } from "../IGeneralService";
import GenericService from "./genericServer";

const GeneralServiceMocks: IGeneralService = {
  ...GenericService,
  extrairPassageirosIA: function (
    _texto?: string,
    _arquivos?: { base64: string; mimeType: string }[],
  ): Promise<ServiceResponse<any>> {
    throw new Error("Function not implemented.");
  },
  updateUser: function (
    _payload: UserUpdateRequest,
  ): Promise<ServiceResponse<UserResponseToFrontend>> {
    throw new Error("Function not implemented.");
  },
  flushUserCache: function (
    _userId: string,
  ): Promise<ServiceResponse<{ success: boolean; message: string }>> {
    throw new Error("Function not implemented.");
  },
  registerUser: function (
    _payload: UserCreateRequest,
  ): Promise<ServiceResponse<UserResponseToFrontend>> {
    throw new Error("Function not implemented.");
  },
  updateAppPassword: function (
    _currentPassRaw: string,
    _newPassRaw: string,
  ): Promise<ServiceResponse<{ success: boolean; message: string }>> {
    throw new Error("Function not implemented.");
  },
  forgotPassword: function (
    _email: string,
  ): Promise<ServiceResponse<{ success: boolean; message: string }>> {
    throw new Error("Function not implemented.");
  },
  completeTour: function (
    _pageKey: string,
  ): Promise<ServiceResponse<{ success: boolean }>> {
    throw new Error("Function not implemented.");
  },
  getStatement: function (
    _page?: number,
    _limit?: number,
    _filters?: StatementFilters,
  ): Promise<ServiceResponse<StatementResponse>> {
    throw new Error("Function not implemented.");
  },
  generatePixPayment: function (
    _payload: PixPaymentRequest,
  ): Promise<ServiceResponse<PixPaymentResponse>> {
    throw new Error("Function not implemented.");
  },
  checkPaymentStatus: function (
    _transactionId: string,
  ): Promise<ServiceResponse<{ status: string }>> {
    throw new Error("Function not implemented.");
  },
  getOperationsStatement: function (
    _page: number,
    _limit: number,
    _filters: {
      from?: string;
      to?: string;
      placa?: string | string[];
      gerencial?: boolean;
    },
  ): Promise<ServiceResponse<OperationStatementResponse>> {
    throw new Error("Function not implemented.");
  },
  buscarCidades: function (
    _nomeCidade: string,
  ): Promise<ServiceResponse<BusCity[]>> {
    throw new Error("Function not implemented.");
  },
  buscarPassagens: function (
    _origemSlug: string,
    _destinoSlug: string,
    _data: string,
  ): Promise<ServiceResponse<BusPassagensResponse>> {
    throw new Error("Function not implemented.");
  },
  sincronizarMovimentacao: function (
    _placa: string,
    _numSolicitacao: string,
    _tipo?: string,
  ): Promise<ServiceResponse<OperationStatementItem>> {
    throw new Error("Function not implemented.");
  },
  healthCheck: function (): Promise<HealthCheckResponse> {
    throw new Error("Function not implemented.");
  },
};

export default GeneralServiceMocks;
