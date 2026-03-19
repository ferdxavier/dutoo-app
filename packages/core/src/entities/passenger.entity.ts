export interface Passenger {
  // Adicionando | undefined explicitamente para compatibilidade com a regra rigorosa
  idAntt?: string;
  id?: string;
  nome: string;
  numeroDoc?: string | null;
  tipoDoc?: string | null;
  orgao?: string | null;
  situacao?: string | null;
  criancaColo?: string | null;
  telefone?: string | null;
}

export interface UpdatePassengerRequest {
  placa: string;
  numSolicitacao: string;
  deletedPassenger: string;
  passageiro: Passenger;
}

export class PassengerMapper {
  static toDomain(raw: any): Passenger {
    return {
      id: raw.id,
      nome: raw.nome || "",
      // Aqui garantimos: PEGA do banco (snake) -> ENTREGA pro app (camel)
      numeroDoc: raw.numeroDoc || null,
      tipoDoc: raw.tipoDoc || null,
      orgao: raw.orgao || null,
      situacao: raw.situacao || null,
      criancaColo: raw.criancaColo || "NAO",
      telefone: raw.telefone || null,
    };
  }

  static toDomainList(items: any[]): Passenger[] {
    if (!Array.isArray(items)) return [];
    return items.map((item) => this.toDomain(item));
  }
  /**
   * Converte do App (camelCase) para o PocketBase (snake_case)
   */
  static toPersistence(p: Passenger) {
    return {
      // O PocketBase gera o ID automaticamente, então só enviamos se necessário
      nome: p.nome?.trim().toUpperCase(),
      numeroDoc: p.numeroDoc?.trim().toUpperCase(),
      tipoDoc: p.tipoDoc,
      orgao: p.orgao?.trim().toUpperCase(),
      situacao: p.situacao,
      criancaColo: p.criancaColo?.trim().toUpperCase(),
      telefone: p.telefone?.replace(/\D/g, ""), // Apenas números para o banco
    };
  }
}
