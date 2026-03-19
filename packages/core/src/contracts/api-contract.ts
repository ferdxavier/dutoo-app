// @dutoo/core - API_CONTRACT revisado para sua realidade atual
export const API_CONTRACT = {
  AUTH: {
    REGISTER: { path: "/register", method: "POST" },
    FORGOT_PASSWORD: { path: "/forgot-password", method: "POST" },
    UPDATE_APP_PASSWORD: { path: "/user/update-password", method: "POST" },
  },
  USER: {
    UPDATE_PROFILE: { path: "/profile", method: "PUT" }, // Bate com seu apiClient.put('/profile')
    FLUSH_CACHE: { path: "/users/:id/flush", method: "POST" }, // Bate com seu apiClient.post('/users/...')
    COMPLETE_TOUR: { path: "/user/complete-tour/:pageKey", method: "POST" },
  },
  ANTT_TRIPS: {
    LOGIN: { path: "/login", method: "POST" },
    TEST_LOGIN: { path: "/login-antt-test", method: "GET" },
    LIST_PENDING: { path: "/todas-pendentes", method: "GET" }, // Bate com seu obterViagens
    GET_DETAILS: { path: "/obter-viagem", method: "GET" },
    LIST_AUTHORIZED: {
      path: "/listar-solicitacoes-autorizadas",
      method: "GET",
    },
    LIST_RECENT_PLATES: { path: "/listar-placas-recentes", method: "GET" },
    EMIT: { path: "/emitir-viagem", method: "POST" },
    PARTIAL_UPDATE: { path: "/alterar-viagem-parcial", method: "POST" },
    GET_PDF: { path: "/obter-pdf-viagem", method: "POST" },
    STREAM: { path: "/viagens/stream", method: "GET" }, // Bate com seu viajarStreamService
    GET_PROGRESS: { path: "/progresso-viagem", method: "GET" },
  },
  ANTT_PASSENGERS: {
    LIST: { path: "/passageiros", method: "GET" },
    ADD_BATCH: { path: "/adicionar-passageiros-viagem", method: "POST" }, // Seu método 'digitalizar'
    UPDATE_SINGLE: { path: "/atualizar-passageiro", method: "POST" },
    DELETE_SINGLE: { path: "/excluir-passageiro", method: "DELETE" },
    CLEAR_LIST: { path: "/limpar-viagem", method: "POST" },
    TRANSFER: { path: "/transferir-passageiros", method: "POST" },
    EXTRACT_IA: { path: "/extrair-passageiros", method: "POST" },
  },
  FINANCIAL: {
    GENERATE_PIX: { path: "/payments/pix", method: "POST" },
    GET_PAYMENT_STATUS: {
      path: "/payments/status/:transactionId",
      method: "GET",
    },
    GET_STATEMENT: { path: "/credits/statement", method: "GET" },
    GET_OPERATIONS_REPORT: {
      path: "/credits/operations-statement",
      method: "GET",
    },
  },
  SYSTEM: {
    HEALTH: { path: "/health", method: "GET" },
    SYNC_POCKET: { path: "/viagens/sync-pocket-status", method: "POST" },
    CHECK_STATUS_FAST: { path: "/viagens/verificar-emissao", method: "POST" },
  },
  DRIVERS: {
    LIST_AVAILABLE: { path: "/listar-motoristas", method: "GET" },
  },
} as const;
