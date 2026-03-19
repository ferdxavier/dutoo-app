export const FATOR_VALOR_REAL = 6.6;
export const BONUS_AMOUNT = 10;

export const PLANOS = [
  /*  {
    id: "plan_areia",
    nome: "Areia",
    creditos: 1,
    valor: FATOR_VALOR_REAL * 1,
    corPrincipal: "#EEE0C7",
    gradient: "from-stone-400/20 to-transparent",
  },*/
  {
    id: "plan_bronze",
    nome: "Bronze",
    creditos: 15,
    valor: FATOR_VALOR_REAL * 15,
    corPrincipal: "#CD7F32",
    gradient: "from-orange-500/10 to-transparent",
  },
  {
    id: "plan_prata",
    nome: "Prata",
    creditos: 25,
    valor: FATOR_VALOR_REAL * 25,
    corPrincipal: "#3b82f6",
    gradient: "from-blue-500/10 to-transparent",
  },
  {
    id: "plan_ouro",
    nome: "Ouro",
    creditos: 40,
    valor: FATOR_VALOR_REAL * 40,
    corPrincipal: "#fbbf24",
    gradient: "from-amber-500/10 to-transparent",
  },
] as const; // O 'as const' torna os valores literais (readonly)

// Extrai os IDs literais: "plan_areia" | "plan_bronze" | "plan_prata" | "plan_ouro"
export type PlanoId = (typeof PLANOS)[number]["id"];

export interface IPlano {
  id: PlanoId;
  nome: string;
  creditos: number;
  valor: number;
  corPrincipal: string;
  gradient: string;
}

// Helper tipado
export const getPlanoById = (id: PlanoId): IPlano | undefined =>
  PLANOS.find((p) => p.id === id) as IPlano | undefined;
