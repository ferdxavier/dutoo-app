import type { Passenger } from "../passenger.entity.js";
import type { PassengerResponse } from "./passenger.js";

export type ManifestTipo = "1" | "5";
export type ManifestSituacao =
  | "pendente"
  | "emitida"
  | "cancelada"
  | "autorizada"
  | "em_aprovacao";

export interface Motorista {
  id: string;
  index: number;
  nome: string;
  cpf?: string;
}

export interface MotoristaAvailable {
  id: string;
  nome: string;
  cpf: string;
}

export interface ViagemAutorizada {
  numAutorizacao: string;
  emissao: string;
  situacao: ManifestSituacao;
  numSolicitacao: string;
  placa: string;
  dtInicio: string;
  dtVolta: string;
  tipo: ManifestTipo;
  cnpj: string;
}

export interface SolicitacaoResponse {
  placa: string;
  numSolicitacao: string;
  situacao: ManifestSituacao;
  cnpj: string;
  tipo: ManifestTipo;
  dtInicio: string;
  hrInicio: string;
  dtVolta: string;
  contratante: string;
  numAutorizacao?: string;
  detalhes?: SolicitacaoDetails;
}

export interface SolicitacaoDetails {
  // Adicionado "?" em todos os blocos principais
  empresa?: {
    cnpj: string;
    nome: string;
  };
  veiculo?: {
    chassi: string;
    placa: string;
  };
  contratante?: {
    nome: string;
    documento: string;
    tipoDoc: "1" | "2" | "3";
  };
  fiscal?: {
    notaFiscal: string;
    serieNotaFiscal: string;
    ufNotaFiscalCod: string;
    valorNf: string;
    dtEmissaoNf: string;
  };
  viagem?: {
    dtHoje: string;
    hrHoje: string;
    dtInicio?: string;
    hrInicio?: string;
    ufOrigemCod?: string;
    paisCod: string;
    ufDestinoCod?: string;
    municipioOrigem?: string;
    motivoViagem: string;
    municipioDestino?: string;
    extensaoRoteiro: string;
    viagemVazia: string;
    logradouro?: string;
    qtdePessoas?: string;
    kmLimite?: string;
    regimeTipo?: string;
    moto1Id?: string;
    moto2Id?: string;
    moto3Id?: string;
  };
  motoristas?: Motorista[]; // Também opcional
  passageiros?: PassengerResponse[]; // Também opcional
  tipo: number;
}

export interface TripRequest {
  placa: string;
  numSolicitacao: string;
  passageiros: Passenger[];
}

export interface AnttEmitirResponse {
  success: boolean;
  message: string;
}

export interface ATFRequest {
  tipoAtf: string;
  placa: string;
  status: string;
  origem: string;
  dataIda: string;
  horaIda: string;
  distanciaIda: string;
  destino: string;
  dataVolta: string;
  horaVolta: string;
  distanciaVolta: string;
  itinerario: string;
  numDocFiscal: string;
  serieDocFiscal: string;
}

// 2. Tipagem para a Resposta do Sistema (Response)
export interface ATFResponse {
  numeroAtf: string;
  status?: string;
}

// 1. Definição da Entidade para Submissão (Request)
export type TipoContratante =
  | "Pessoa Juridica"
  | "Pessoa fisica"
  | "Estrangeiro";

export interface ANTTRequest {
  placa: string;
  nomeContratante: string;
  tipoContratante: TipoContratante;
  documentoContratante: string;
  valorNf: string;
  numNf: string;
  serieNf: string;
  ufNf: string;
  dataEmissaoNf: string;
  dataViagem: string;
  horaViagem: string;
  paisOrigem: string;
  ufOrigem: string;
  municipioOrigem: string;
  logradouroOrigem: string;
  motorista1: string;
  motorista2: string;
  motorista3: string;
  motivoViagem: string;
  qtdPessoas: string;
  kmTotal: string;
  ufRetorno: string;
  municipioRetorno: string;
  isEquipe: boolean;
}
