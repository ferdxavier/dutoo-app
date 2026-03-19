// src/services/IAnttService.ts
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
import type { IService } from "./IService";

export interface IAnttService extends IService {
  // Autenticação e Detalhes
  loginAntt(
    placa: string,
    tentativas?: number,
    debug?: boolean,
  ): Promise<ServiceResponse<any>>;

  loginAnttTeste(
    placa: string,
    anttpwRaw: string,
  ): Promise<ServiceResponse<any>>;

  // Digitalização e Status
  digitalizar(
    data: TripRequest,
    complemento?: number,
    sobrescrever?: boolean,
  ): Promise<ServiceResponse<DigitalizarPassengerResponse>>;

  updatePassenger(
    data: UpdatePassengerRequest,
  ): Promise<ServiceResponse<PassengerResponse>>;

  statusDigitalizacao(
    placa: string,
    numSolicitacao: string,
  ): Promise<ServiceResponse<StatusProgresso>>;

  // Consultas de Pendências
  obterViagens(): Promise<ServiceResponse<SolicitacaoResponse[]>>;

  obterViagensStream(
    onChunk: (data: SolicitacaoResponse[], isDetails?: boolean) => void,
    onFinished: () => void,
    onError: (errorData: {
      placa: string;
      error: string;
      status?: number;
      fatal?: boolean; // 🔥 ADICIONE ESTA LINHA AQUI
    }) => void,
    placas: string[],
    situacao?: "pendente" | "emitida" | "todas",
    sizeEachData?: number,
  ): Promise<void>;

  obterPassageirosRegistrados(
    placa: string,
    numSolicitacao: string,
    tipo?: number,
  ): Promise<ServiceResponse<PassengerResponse[]>>;

  // Operações de Passageiros
  limparListaPassageiros(
    placa: string,
    numSolicitacao: string,
    tentativas?: number,
  ): Promise<ServiceResponse<any>>;

  excluirPassageiroUnico(
    placa: string,
    numSolicitacao: string,
    nome: string,
    documento: string,
    tentativas?: number,
  ): Promise<ServiceResponse<any>>;

  excluirPassageiroAntt(
    placa: string,
    numSolicitacao: string,
    idAntt: string,
  ): Promise<
    ServiceResponse<{ success: boolean; message: string; id_antt: string }>
  >;

  transferirPassageiros(
    placaOrigem: string,
    solicitacaoOrigem: string,
    placaDestino: string,
    solicitacaoDestino: string,
    sobrescrever?: boolean,
  ): Promise<ServiceResponse<any>>;

  // Finalização e Documentos
  emitirViagem(
    placa: string,
    numSolicitacao: string,
  ): Promise<ServiceResponse<AnttEmitirResponse>>;

  obterMotoristasDisponiveis(
    placa: string,
    numSolicitacao: string,
  ): Promise<ServiceResponse<Motorista[]>>;

  obterPdfViagem(
    placa: string,
    numSolicitacao: string,
    tentativas?: number,
  ): Promise<Blob>;

  placasRecentes(
    placa: string,
    anttpwRaw?: string,
  ): Promise<ServiceResponse<string[]>>;

  alterarViagemParcial(
    placa: string,
    numSolicitacao: string,
    dados: {
      motoristas?: {
        moto1: MotoristaUpdateViagem;
        moto2?: MotoristaUpdateViagem;
        moto3?: MotoristaUpdateViagem;
      };
      dtInicio?: string;
      hrInicio?: string;
      qtdPessoas?: number | string;
    },
  ): Promise<ServiceResponse<SolicitacaoResponse>>;

  /* 
  obterViagemmm(
    placa: string,
    numSolicitacao: string,
    options?: { tentativas: number; trazerPassageiros: boolean },
    segundoPlano?: boolean,
  ): Promise<ServiceResponse<TripDetailResponse>>;

  listarSolicitacoesAutorizadasss(
    placa: string,
    dataInicio?: string,
    dataFim?: string,
  ): Promise<ServiceResponse<TripDetailResponse[]>>;
  */
}
