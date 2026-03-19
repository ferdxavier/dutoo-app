import type {
  AnttEmitirResponse,
  DigitalizarPassengerResponse,
  Motorista,
  MotoristaUpdateViagem,
  PassengerResponse,
  ServiceResponse,
  SolicitacaoResponse,
  StatusProgresso,
  //TripDetailResponse,
  TripRequest,
  UpdatePassengerRequest,
} from "@dutoo/core";
import type { IAnttService } from "../IAnttService";
import GenericService from "./genericServer";

const AnttServiceMocks: IAnttService = {
  ...GenericService,
  loginAntt: function (
    _placa: string,
    _tentativas?: number,
    _debug?: boolean,
  ): Promise<ServiceResponse<any>> {
    throw new Error("Function not implemented.");
  },
  loginAnttTeste: function (
    _placa: string,
    _anttpwRaw: string,
  ): Promise<ServiceResponse<any>> {
    throw new Error("Function not implemented.");
  },
  digitalizar: function (
    _data: TripRequest,
    _complemento?: number,
    _sobrescrever?: boolean,
  ): Promise<ServiceResponse<DigitalizarPassengerResponse>> {
    throw new Error("Function not implemented.");
  },
  updatePassenger: function (
    _data: UpdatePassengerRequest,
  ): Promise<ServiceResponse<PassengerResponse>> {
    throw new Error("Function not implemented.");
  },
  statusDigitalizacao: function (
    _placa: string,
    _numSolicitacao: string,
  ): Promise<ServiceResponse<StatusProgresso>> {
    throw new Error("Function not implemented.");
  },
  obterViagens: function (): Promise<ServiceResponse<SolicitacaoResponse[]>> {
    throw new Error("Function not implemented.");
  },
  obterViagensStream: function (
    _onChunk: (data: SolicitacaoResponse[], isDetails?: boolean) => void,
    _onFinished: () => void,
    _onError: (errorData: {
      placa: string;
      error: string;
      status?: number;
      fatal?: boolean;
    }) => void,
    _placas: string[],
    _situacao?: "pendente" | "emitida" | "todas",
    _sizeEachData?: number,
  ): Promise<void> {
    throw new Error("Function not implemented.");
  },
  obterPassageirosRegistrados: function (
    _placa: string,
    _numSolicitacao: string,
    _tipo?: number,
  ): Promise<ServiceResponse<PassengerResponse[]>> {
    throw new Error("Function not implemented.");
  },
  limparListaPassageiros: function (
    _placa: string,
    _numSolicitacao: string,
    _tentativas?: number,
  ): Promise<ServiceResponse<any>> {
    throw new Error("Function not implemented.");
  },
  excluirPassageiroUnico: function (
    _placa: string,
    _numSolicitacao: string,
    _nome: string,
    _documento: string,
    _tentativas?: number,
  ): Promise<ServiceResponse<any>> {
    throw new Error("Function not implemented.");
  },
  excluirPassageiroAntt: function (
    _placa: string,
    _numSolicitacao: string,
    _idAntt: string,
  ): Promise<
    ServiceResponse<{ success: boolean; message: string; id_antt: string }>
  > {
    throw new Error("Function not implemented.");
  },
  transferirPassageiros: function (
    _placaOrigem: string,
    _solicitacaoOrigem: string,
    _placaDestino: string,
    _solicitacaoDestino: string,
    _sobrescrever?: boolean,
  ): Promise<ServiceResponse<any>> {
    throw new Error("Function not implemented.");
  },
  emitirViagem: function (
    _placa: string,
    _numSolicitacao: string,
  ): Promise<ServiceResponse<AnttEmitirResponse>> {
    throw new Error("Function not implemented.");
  },
  obterMotoristasDisponiveis: function (
    _placa: string,
    _numSolicitacao: string,
  ): Promise<ServiceResponse<Motorista[]>> {
    throw new Error("Function not implemented.");
  },
  obterPdfViagem: function (
    _placa: string,
    _numSolicitacao: string,
    _tentativas?: number,
  ): Promise<Blob> {
    throw new Error("Function not implemented.");
  },
  placasRecentes: function (
    _placa: string,
    _anttpwRaw?: string,
  ): Promise<ServiceResponse<string[]>> {
    throw new Error("Function not implemented.");
  },
  alterarViagemParcial: function (
    _placa: string,
    _numSolicitacao: string,
    _dados: {
      motoristas?: {
        moto1: MotoristaUpdateViagem;
        moto2?: MotoristaUpdateViagem;
        moto3?: MotoristaUpdateViagem;
      };
      dtInicio?: string;
      hrInicio?: string;
      qtdPessoas?: number | string;
    },
  ): Promise<ServiceResponse<SolicitacaoResponse>> {
    throw new Error("Function not implemented.");
  },
};

export default AnttServiceMocks;
