import type {
  AnttEmitirResponse,
  DigitalizarPassengerResponse,
  Motorista,
  MotoristaUpdateViagem,
  PassengerResponse,
  SolicitacaoResponse,
  StatusProgresso,
  //TripDetailResponse,
  TripRequest,
  UpdatePassengerRequest,
} from "@dutoo/core";
import type { IAnttService } from "../IAnttService";
import api from "./apiClient";
import { viajarStreamService } from "./apiClientStrem";
import GenericService from "./genericServer";

const AnttService: IAnttService = {
  ...GenericService,

  loginAntt: async (placa: string, tentativas = 5) => {
    return AnttService._handleRequest(
      api.post("/trips/login", null, { params: { placa, tentativas } }),
    );
  },

  loginAnttTeste: async (placa: string, anttpwRaw: string) => {
    const encrypted = AnttService._encryptRSA(anttpwRaw);
    return AnttService._handleRequest(
      api.get("/trips/login-test", {
        params: { placa, ...(encrypted && { anttpw: encrypted }) },
      }),
    );
  },

  /* obterViagemmmm: async (placa: string, numSolicitacao: string) => {
    // Busca detalhes na rota de autorizadas
    return AnttService._handleRequest<TripDetailResponse>(
      api.get("/trips/autorizadas", { params: { placa, numSolicitacao } }),
    );
  },*/

  obterViagens: async () => {
    return AnttService._handleRequest<SolicitacaoResponse[]>(
      api.get("/trips/stream", { params: { situacao: "pendente" } }),
    );
  },

  obterViagensStream: async (
    onChunk,
    onFinished,
    onError: (err: {
      placa: string;
      error: string;
      status?: number;
      fatal?: boolean;
    }) => void, // 🔥 TIPAGEM AQUI TAMBÉM
    placas,
    situacao = "pendente",
    sizeEachData = 2,
  ) => {
    const params = new URLSearchParams();
    params.append("situacao", situacao);
    params.append("size_each_data", sizeEachData.toString());
    placas.forEach((p) => params.append("placa", p));
    const url = `/trips/stream?${params.toString()}`;
    await viajarStreamService.conectarViagens<SolicitacaoResponse[]>(
      url,
      onChunk,
      onFinished,
      onError,
    );
  },

  emitirViagem: async (placa: string, numSolicitacao: string) => {
    return AnttService._handleRequest<AnttEmitirResponse>(
      api.post("/trips/emitir", { placa, numSolicitacao }),
    );
  },

  obterPdfViagem: async (
    placa: string,
    numSolicitacao: string,
    tentativas = 5,
  ) => {
    const response = await api.post("/trips/obter-pdf", null, {
      params: { placa, numSolicitacao, tentativas },
      responseType: "blob",
    });
    return response.data;
  },

  /*
  listarSolicitacoesAutorizadassss: async (
    placa: string,
    dataInicio?: string,
    dataFim?: string,
  ) => {
    return AnttService._handleRequest<TripDetailResponse[]>(
      api.get("/trips/autorizadas", { params: { placa, dataInicio, dataFim } }),
    );
  },*/

  placasRecentes: async (placa: string, anttpwRaw?: string) => {
    const encrypted = anttpwRaw
      ? AnttService._encryptRSA(anttpwRaw)
      : undefined;
    return AnttService._handleRequest<string[]>(
      api.get("/trips/placas-recentes", {
        params: { placa, ...(encrypted && { anttpw: encrypted }) },
      }),
    );
  },

  alterarViagemParcial: async (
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
  ) => {
    return AnttService._handleRequest<SolicitacaoResponse>(
      api.post("/trips/alterar-parcial", { placa, numSolicitacao, ...dados }),
    );
  },

  statusDigitalizacao: async (placa: string, numSolicitacao: string) => {
    return AnttService._handleRequest<StatusProgresso>(
      api.get("/trips/progresso", { params: { placa, numSolicitacao } }),
    );
  },

  // --- MÓDULO: PASSAGEIROS (Prefixos: /passengers) ---

  digitalizar: async (
    data: TripRequest,
    complemento = 0,
    sobrescrever = false,
  ) => {
    return AnttService._handleRequest<DigitalizarPassengerResponse>(
      api.post(
        "/passengers/batch-add",
        { ...data, complemento, sobrescrever },
        { timeout: 90000 },
      ),
    );
  },

  obterPassageirosRegistrados: async (
    placa: string,
    numSolicitacao: string,
    tipo: number = 1,
  ) => {
    return AnttService._handleRequest<PassengerResponse[]>(
      api.get("/passengers", { params: { placa, numSolicitacao, tipo } }),
    );
  },

  limparListaPassageiros: async (
    placa: string,
    numSolicitacao: string,
    tentativas = 5,
  ) => {
    return AnttService._handleRequest(
      api.post("/passengers/clear-all", null, {
        params: { placa, numSolicitacao, tentativas },
      }),
    );
  },

  // RESTAURADO: Este método é exigido pela Interface IAnttService
  excluirPassageiroUnico: async (
    placa: string,
    numSolicitacao: string,
    nome: string,
    documento: string,
    tentativas = 5,
  ) => {
    return AnttService._handleRequest(
      api.delete("/passengers/delete", {
        params: { placa, numSolicitacao, nome, documento, tentativas },
      }),
    );
  },

  excluirPassageiroAntt: async (
    placa: string,
    numSolicitacao: string,
    idAntt: string,
  ) => {
    return AnttService._handleRequest(
      api.delete("/passengers/delete", {
        params: { placa, numSolicitacao, idAntt },
      }),
    );
  },

  updatePassenger: async (data: UpdatePassengerRequest) => {
    return AnttService._handleRequest<PassengerResponse>(
      api.post("/passengers/update", data, { timeout: 60000 }),
    );
  },

  transferirPassageiros: async (
    placaOrigem: string,
    solicitacaoOrigem: string,
    placaDestino: string,
    solicitacaoDestino: string,
    sobrescrever = false,
  ) => {
    return AnttService._handleRequest(
      api.post("/passengers/transfer", null, {
        params: {
          placaOrigem,
          solicitacaoOrigem,
          placaDestino,
          solicitacaoDestino,
          sobrescrever,
        },
      }),
    );
  },
  // --- MÓDULO: MOTORISTAS (Prefixos: /drivers) ---

  obterMotoristasDisponiveis: async (placa: string, numSolicitacao: string) => {
    return AnttService._handleRequest<Motorista[]>(
      api.get("/drivers/available", { params: { placa, numSolicitacao } }),
    );
  },
};

export default AnttService;
