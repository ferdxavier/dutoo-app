export interface PassengerResponse {
  // Adicionando | undefined explicitamente para compatibilidade com a regra rigorosa
  idAntt?: string;
  nome: string;
  numeroDoc?: string | null;
  tipoDoc?: string | null;
  orgao?: string | null;
  situacao?: string | null;
  criancaColo?: string | null;
  telefone?: string | null;
}
/*
export interface PassengerNotAddResponse {
  // Adicionando | undefined explicitamente para compatibilidade com a regra rigorosa
  error: string | undefined;
  nome: string;
  numeroDoc?: string | null | undefined;
  tipoDoc?: string | null | undefined;
  orgao?: string | null | undefined;
  situacao?: string | null | undefined;
  criancaColo?: string | null | undefined;
  telefone?: string | null | undefined;
}
  */

export interface PassengerEntity {
  // Adicionando | undefined explicitamente para compatibilidade com a regra rigorosa
  idAntt: string;
  nome: string;
  numeroDoc: string | null;
  tipoDoc: string;
  orgao: string | null;
  situacao: string;
  criancaColo: string | null;
  telefone: string | null;
}

type NotAddPassenger = PassengerEntity & {
  error: string;
};

type AddPassenger = PassengerEntity;
export interface DigitalizarPassengerResponse {
  addItens: AddPassenger[];
  notAddItens: NotAddPassenger[];
}
