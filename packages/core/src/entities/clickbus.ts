// Interface para o item de Passagem
export interface BusTrip {
  empresa: string;
  horario_saida: string;
  horario_chegada: string;
  preco: number;
  classe: string;
  assentos_livres: number;
}

// Resposta da Rota de Passagens
export interface BusPassagensResponse {
  origem: string;
  destino: string;
  data_viagem: string;
  total_opcoes: number;
  opcoes: BusTrip[];
}

// Interface para o item de Cidade (Indexação)
export interface BusCity {
  id: number;
  name: string;
  slug: string;
  useGroupByCity: boolean;
}
