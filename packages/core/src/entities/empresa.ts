export interface QSA {
  pais: string | null;
  nome_socio: string;
  codigo_pais: number | null;
  faixa_etaria: string;
  cnpj_cpf_do_socio: string;
  qualificacao_socio: string;
  codigo_faixa_etaria: number;
  data_entrada_society: string;
  identificador_de_socio: number;
  cpf_representante_legal: string;
  nome_representante_legal: string;
  codigo_qualificacao_socio: number;
  qualificacao_representante_legal: string;
  codigo_qualificacao_representante_legal: number;
}

export interface CNAE {
  codigo: number;
  descricao: string;
}

export interface RegimeTributario {
  ano: number;
  cnpj_da_scp: string | null;
  forma_de_tributacao: string;
  quantidade_de_escrituracoes: number;
}

export interface BrasilAPI_CNPJResponse {
  cnpj: string;
  razao_social: string;
  nome_fantasia: string;
  uf: string;
  cep: string;
  municipio: string;
  bairro: string;
  logradouro: string;
  numero: string;
  complemento: string;
  descricao_tipo_de_logradouro: string;

  status: string; // "ATIVA", etc
  situacao_cadastral: number;
  descricao_situacao_cadastral: string;
  data_situacao_cadastral: string;

  porte: string;
  codigo_porte: number;
  capital_social: number;
  data_inicio_atividade: string;
  natureza_juridica: string;
  codigo_natureza_juridica: number;

  ddd_telefone_1: string;
  ddd_telefone_2: string;
  ddd_fax: string;
  email: string | null;

  cnae_fiscal: number;
  cnae_fiscal_descricao: string;
  cnaes_secundarios: CNAE[];

  qsa: QSA[];
  regime_tributario: RegimeTributario[];

  codigo_municipio: number;
  codigo_municipio_ibge: number;
  identificador_matriz_filial: number;
  descricao_identificador_matriz_filial: string;

  // Campos de MEI e Simples Nacional
  opcao_pelo_mei: boolean | null;
  opcao_pelo_simples: boolean | null;
  data_opcao_pelo_simples: string | null;
  data_exclusao_do_simples: string | null;
}
