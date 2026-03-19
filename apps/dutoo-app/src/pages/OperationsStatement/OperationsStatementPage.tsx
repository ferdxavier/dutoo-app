import type { ICreditsLog, OperationStatementItem } from "@dutoo/core";
import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import {
  LuArrowDownLeft,
  LuArrowUpRight,
  LuChevronDown,
  LuHistory,
  LuInfo,
  LuLoader,
  LuSearch,
} from "react-icons/lu";
import {
  ConfirmDialog,
  type ModalConfirmProps,
} from "../../components/dialog/ConfirmModal";
import { useAuth } from "../../contexts/AuthContext";
import AnttServiceManager from "../../services/api/AnttServiceManager";
import GeneralServiceManager from "../../services/api/GeneralServiceManager";
import {
  formatarDataDDMMAAHHMMBR,
  formatarDataDDMMAAHHMMBRBR,
} from "../../utis/formators/formatarDataDDMMAAHHMMBR";
import { VehicleSelector } from "../dashboard/components/VehicleSelector";

const OperationsStatementPage: React.FC = () => {
  const { user } = useAuth();

  const getTodayStr = () => new Date().toISOString().split("T")[0];
  const getThirtyDaysAgoStr = () => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split("T")[0];
  };

  const [items, setItems] = useState<OperationStatementItem[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [selectedPlacas, setSelectedPlacas] = useState<string[]>([]);
  const [searchPlacaFilter, setSearchPlacaFilter] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const [fromDate, setFromDate] = useState<string>(getThirtyDaysAgoStr());
  const [toDate, setToDate] = useState<string>(getTodayStr());

  // 1. Sincroniza as placas do usuário para o estado (apenas uma vez)
  useEffect(() => {
    if (user?.placas && user.placas.length > 0 && selectedPlacas.length === 0) {
      setSelectedPlacas(user.placas);
    }
  }, [user?.placas]);

  const filteredPlacasToSelect = useMemo(() => {
    const todas = user?.placas || [];
    if (!searchPlacaFilter) return todas;
    return todas.filter((p: string) =>
      p.toLowerCase().includes(searchPlacaFilter.toLowerCase()),
    );
  }, [user?.placas, searchPlacaFilter]);

  // 2. Função de busca principal
  const handleSearch = async (
    pageNum: number = 1,
    isNewSearch: boolean = true,
    forcePlacas?: string[], // Adicionamos este parâmetro para o boot inicial
  ) => {
    // Se não houver placas no estado E não houver placas forçadas (boot), aí sim bloqueia
    const placasParaBuscar = forcePlacas || selectedPlacas;

    if (!user || placasParaBuscar.length === 0) {
      if (isNewSearch) {
        // Só mostra o toast se não for o carregamento automático inicial
        if (!forcePlacas) toast.error("Selecione ao menos uma placa.");
      }
      return;
    }

    setLoading(true);
    if (isNewSearch) {
      setPage(1);
      setExpandedId(null);
    }

    try {
      const res = await GeneralServiceManager.getOperationsStatement(
        pageNum,
        10,
        {
          from: fromDate || undefined,
          to: toDate || undefined,
          placa: placasParaBuscar,
          gerencial: false,
        },
      );

      if (res.success) {
        setItems((prev) =>
          isNewSearch ? res.data.items : [...prev, ...res.data.items],
        );
        setHasMore(res.data.page < res.data.totalPages);
      }
    } catch (err) {
      toast.error("Erro ao carregar histórico.");
    } finally {
      setLoading(false);
    }
  };

  // 1. Mapeamento de Status da Operação (Header do Card)
  const operationStatusMap: Record<
    string,
    { label: string; class: string; sub: string }
  > = {
    aguardando_confirmacao: {
      label: "Aguardando Confirmação",
      // 1. whitespace-normal: Permite que o texto quebre
      // 2. leading-tight: Diminui o espaço entre as linhas para não ficar feio
      // 3. w-min ou w-[100px]: Força uma largura pequena para o texto ser empurrado
      class:
        "bg-amber-50 text-[9px] md:text-[9.5px]  text-amber-700 border-amber-100 whitespace-normal leading-tight text-center p-1 px-2 inline-block",
      sub: "Crédito reservado (Em aprovação)",
    },
    confirmado: {
      label: "Confirmado",
      class:
        "bg-blue-50 text-[9px] md:text-[10px] text-blue-700 border-blue-100",
      sub: "Crédito realizado",
    },
    estornado: {
      label: "Estornado",
      class:
        "bg-slate-100 text-[9px] md:text-[10px] text-slate-500 border-slate-200",
      sub: "Operação revertida pelo usuário",
    },
    cancelado_antt: {
      label: "Cancelado ANTT",
      class:
        "bg-green-50 text-[9px] md:text-[10px] text-green-700 border-green-100",
      sub: "Saldo devolvido por cancelamento da viagem",
    },
    default: {
      label: "Em Processamento",
      class:
        "bg-slate-50 text-[9px] md:text-[10px] text-slate-400 border-slate-100",
      sub: "Sincronizando dados...",
    },
  };

  const [deletingPassenger, setDeletingPassenger] = useState(false);

  const [modalConfirm, setModalConfirm] = useState<ModalConfirmProps>({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {}, // Deixe vazio aqui
    isDanger: false,
  });

  const executeLimparTudo = async (itemToDelete: OperationStatementItem) => {
    if (!itemToDelete) return;

    setModalConfirm((prev) => ({ ...prev, isOpen: false }));
    const loadingToast = toast.loading("Limpando manifesto na ANTT...");
    setDeletingPassenger(true);

    try {
      const resExclusao = await AnttServiceManager.limparListaPassageiros(
        itemToDelete.placa,
        itemToDelete.numSolicitacao,
      );

      if (resExclusao.success) {
        const resUpdate = await GeneralServiceManager.getOperationsStatement(
          1,
          10,
          {
            from: fromDate || undefined,
            to: toDate || undefined,
            placa: [itemToDelete.placa],
            gerencial: false,
          },
        );

        if (resUpdate.success) {
          const itemAtualizado = resUpdate.data.items.find(
            (i: OperationStatementItem) =>
              i.numSolicitacao === itemToDelete.numSolicitacao,
          );

          if (itemAtualizado) {
            setItems((prevItems) => {
              // 1. Substitui o item que foi alterado
              const novosItens = prevItems.map((item) =>
                item.numSolicitacao === itemToDelete.numSolicitacao
                  ? itemAtualizado
                  : item,
              );

              // 2. Reordena a lista localmente seguindo EXATAMENTE a regra do PocketBase
              return [...novosItens].sort((a, b) => {
                // Regra 1: Status "aguardando_confirmacao" sempre no topo
                // (Simulando o sort: "status" onde o 'a' de aguardando vem antes do 'c' de confirmado)
                if (
                  a.status === "aguardando_confirmacao" &&
                  b.status !== "aguardando_confirmacao"
                )
                  return -1;
                if (
                  a.status !== "aguardando_confirmacao" &&
                  b.status === "aguardando_confirmacao"
                )
                  return 1;

                // Regra 2: Se os status forem iguais, ordena pela dataViagem MAIOR ao topo
                // (Simulando o sort: "-dataViagem" do backend)
                const dataA = new Date(a.dataViagem || a.created).getTime();
                const dataB = new Date(b.dataViagem || b.created).getTime();

                return dataB - dataA; // Invertido: maior data (mais recente/futura) primeiro
              });
            });

            toast.success("Manifesto limpo e saldo atualizado!", {
              id: loadingToast,
            });
          } else {
            handleSearch(page, false);
            toast.success("Dados atualizados.", { id: loadingToast });
          }
        }
      } else {
        toast.error(resExclusao.error || "Erro ao limpar manifesto.", {
          id: loadingToast,
        });
      }
    } catch (err) {
      console.error("Erro no executeLimparTudo:", err);
      toast.error("Não foi possível processar a limpeza.", {
        id: loadingToast,
      });
    } finally {
      setDeletingPassenger(false);
    }
  };

  // 3. Na função que abre o modal, passamos a referência da função local
  const handleEstorneOperacao = (item: OperationStatementItem) => {
    // Abrimos o modal passando a função que declaramos no escopo do componente
    setModalConfirm({
      isOpen: true,
      title: "Excluir Todos",
      message: `Você tem certeza que deseja remover todos os passageiros da solicitação ${item.numSolicitacao}?`,
      onConfirm: () => executeLimparTudo(item),
      isDanger: true,
    });
  };

  // Memoização para filtrar a lista em tempo real
  // Estado para o texto do input
  const [searchTerm, setSearchTerm] = useState("");

  // Memoização para filtrar a lista em tempo real
  const filteredItems = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return items;

    return items.filter(
      (item) =>
        item.placa.toLowerCase().includes(term) ||
        item.numSolicitacao.toLowerCase().includes(term) ||
        item.status.toLowerCase().includes(term),
    );
  }, [items, searchTerm]);

  /**
   * 3. GATILHO DE INICIALIZAÇÃO
   * Corrigido: Passamos as placas do usuário diretamente para evitar o delay do estado
   */
  useEffect(() => {
    if (user?.id && user?.placas && user.placas.length > 0) {
      handleSearch(1, true, user.placas);
    }
  }, [user?.id]);

  const inputDateStyle =
    "w-full h-10.5 bg-slate-50 border border-slate-200 rounded-xl px-3 text-xs font-bold outline-none focus:ring-2 focus:ring-slate-900/10 transition-all cursor-pointer";

  return (
    <>
      {modalConfirm.isOpen && (
        <ConfirmDialog
          modalConfirm={modalConfirm}
          setModalConfirm={setModalConfirm}
          showModal={modalConfirm.isOpen}
        />
      )}
      <div className="p-2 max-w-6xl mx-auto space-y-4">
        <section className="bg-white rounded-4xl border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white shadow-lg">
                <LuHistory size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-800 uppercase italic tracking-tighter leading-none">
                  Viagens
                </h1>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                  Monitoramento de Operações
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">
                Saldo
              </span>
              <span className="text-2xl font-black text-slate-900 italic tracking-tighter">
                {user?.credits || 0}{" "}
                <span className="text-[10px] not-italic text-slate-400">
                  CRED
                </span>
              </span>
            </div>
          </div>

          <div className="pt-6 border-t border-dashed border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-6">
              <VehicleSelector
                user={user}
                isCollapsed={false}
                selectedPlacas={selectedPlacas}
                setSelectedPlacas={setSelectedPlacas}
                searchPlacaFilter={searchPlacaFilter}
                setSearchPlacaFilter={setSearchPlacaFilter}
                filteredPlacasToSelect={filteredPlacasToSelect}
                isFocused={isFocused}
                setIsFocused={setIsFocused}
                allowManualEntry={true}
              />
            </div>
            <div className="lg:col-span-4 grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                  De
                </label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className={inputDateStyle}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                  Até
                </label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className={inputDateStyle}
                />
              </div>
            </div>
            <div className="lg:col-span-2">
              <button
                onClick={() => handleSearch(1, true)}
                disabled={loading}
                className="w-full h-10.5 bg-slate-900 text-white rounded-xl flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all disabled:opacity-50 active:scale-95"
              >
                <LuSearch size={16} />
                {loading ? "Buscando..." : "Consultar"}
              </button>
            </div>
          </div>
        </section>

        <div className="bg-white rounded-4xl border border-slate-200 shadow-sm overflow-hidden min-h-125">
          <div className="p-4 border-b border-slate-100 bg-slate-50/30">
            <div className="relative max-w-md mx-auto">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <LuSearch size={16} />
              </div>
              <input
                type="text"
                placeholder="Pesquisar placa ou solicitação na lista..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-10 pl-10 pr-10 bg-white border border-slate-200 rounded-2xl text-[11px] font-bold outline-none focus:ring-2 focus:ring-slate-900/5 transition-all shadow-xs"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-500 transition-colors"
                >
                  <span className="text-xs font-black">X</span>
                </button>
              )}
            </div>
          </div>

          {loading && page === 1 ? (
            <div className="p-20 text-center animate-pulse text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">
              Sincronizando...
            </div>
          ) : filteredItems.length > 0 ? (
            filteredItems.map((item: OperationStatementItem) => {
              const opStatus =
                operationStatusMap[item.status] || operationStatusMap.default;

              const getSituacaoStyle = (sit: string) => {
                const s = sit?.toLowerCase();
                if (s === "emitida" || s === "autorizada")
                  return "bg-emerald-50 text-emerald-700 border-emerald-100";
                if (s === "cancelada")
                  return "bg-rose-50 text-rose-700 border-rose-100";
                if (s === "pendente" || s === "em_aprovacao")
                  return "bg-amber-50 text-amber-700 border-amber-100";
                return "bg-slate-50 text-slate-500 border-slate-100";
              };

              return (
                <div
                  key={item.id}
                  className={`border-b border-slate-100 last:border-0 transition-all duration-300 ${
                    expandedId === item.id
                      ? "bg-slate-50/50"
                      : "bg-white hover:bg-slate-50/20"
                  }`}
                >
                  <div
                    className="p-4 md:p-6 cursor-pointer select-none"
                    onClick={() =>
                      setExpandedId(expandedId === item.id ? null : item.id)
                    }
                  >
                    {/* CONTAINER PRINCIPAL: Mobile usa Flex 2 colunas / Desktop usa Grid 12 */}
                    <div className="flex md:grid md:grid-cols-12 items-center gap-4 w-full">
                      {/* COLUNA 1 (MOBILE): DADOS QUE PULAM LINHA (flex-1 flex-wrap) */}
                      {/* NO DESKTOP: Isso se dissolve nas colunas do grid */}
                      <div className="flex-1 flex flex-wrap md:contents gap-y-4 gap-x-6 items-center">
                        {/* PLACA */}
                        <div className="md:col-span-2 lg:px-5">
                          <div className="flex flex-col items-center border-2 border-slate-900 rounded-lg overflow-hidden w-20 md:w-full bg-white shadow-sm shrink-0">
                            <div className="w-full bg-blue-700 h-1 md:h-1.5" />
                            <span className="text-[12px] md:text-[14px] font-black text-slate-900 py-1 tracking-tighter italic uppercase">
                              {item.placa}
                            </span>
                          </div>
                        </div>

                        {/* DATA E PROTOCOLO */}
                        <div className="md:col-span-4 flex flex-col md:border-l md:border-slate-100 md:pl-6 leading-tight min-w-35">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[8px] font-black text-slate-400 uppercase">
                              Viagem:
                            </span>
                            <span className="text-[11px] font-black text-slate-700 italic">
                              {item.dataViagem
                                ? formatarDataDDMMAAHHMMBRBR(item.dataViagem)
                                : "--/--/--"}
                            </span>
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-[8px] font-black text-slate-400 uppercase">
                              Solicitação:
                            </span>
                            <span className="text-[12px] md:text-[13px] font-black text-slate-800 break-all italic">
                              {item.numSolicitacao}
                            </span>
                          </div>
                        </div>

                        {/* SITUAÇÃO ANTT */}
                        <div className="md:col-span-3 flex flex-col md:border-l md:border-slate-100 md:pl-6 min-w-25">
                          <span className="text-[8px] font-black text-slate-400 uppercase mb-1">
                            Situação ANTT
                          </span>
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[9px] md:text-[10px] min-w-20 font-black px-2 py-0.75 text-center rounded border italic leading-none whitespace-nowrap ${getSituacaoStyle(item.situacao)}`}
                            >
                              {item.status === "estornado"
                                ? "..."
                                : item.situacao
                                    ?.replace("_", " ")
                                    .toUpperCase() || "N/A"}
                            </span>
                          </div>
                        </div>

                        {/* STATUS FINANCEIRO */}
                        <div className="md:col-span-2 text-9 md:text-[10px] flex flex-col md:items-end md:border-l md:border-slate-100 md:pl-6 leading-none min-w-37.5">
                          <span
                            className={`text-center px-3 py-1.5 rounded-full font-black uppercase border shadow-sm transition-all 
    whitespace-normal leading-[1.1] inline-block ${opStatus.class}`}
                          >
                            {opStatus.label}
                          </span>
                          <span className="text-[8px] md:text-[8px] pl-2 font-black text-slate-400 uppercase tracking-widest italic mt-1.5 opacity-70">
                            {opStatus.sub}
                          </span>
                        </div>
                      </div>

                      {/* COLUNA 2 (MOBILE): SETA CENTRALIZADA (estreita) */}
                      {/* NO DESKTOP: vira a 12ª coluna do grid */}
                      <div className="md:col-span-1 flex justify-end items-center shrink-0">
                        <div
                          className={`p-2 rounded-xl transition-all shadow-sm ${
                            expandedId === item.id
                              ? "bg-slate-900 text-white rotate-180"
                              : "bg-slate-100 text-slate-400"
                          }`}
                        >
                          <LuChevronDown size={18} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ÁREA EXPANDIDA */}
                  {expandedId === item.id && (
                    <div className="px-4 md:px-6 pb-6 animate-in fade-in slide-in-from-top-3 duration-300">
                      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
                        <div className="bg-slate-900 p-3.5 flex items-center justify-between">
                          <div className="flex items-center gap-2 text-white">
                            <LuInfo size={14} className="text-blue-400" />
                            <span className="text-[10px] font-black uppercase tracking-widest">
                              Movimentações Financeiras
                            </span>
                          </div>
                          {item.status === "aguardando_confirmacao" &&
                            item.situacao === "pendente" && (
                              <button
                                disabled={deletingPassenger}
                                onClick={() => handleEstorneOperacao(item)}
                                className="bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white text-[9px] font-black px-4 py-1.5 rounded-lg uppercase transition-all"
                              >
                                {deletingPassenger ? (
                                  <LuLoader className="animate-spin" />
                                ) : (
                                  "Cancelar Operação"
                                )}
                              </button>
                            )}
                        </div>
                        <div className="p-4 space-y-4">
                          {item.logs.map((log: ICreditsLog) => {
                            const isEntrada = log.tipo === "entrada";
                            return (
                              <div
                                key={log.id}
                                className="relative flex items-center justify-between group"
                              >
                                <div className="absolute left-2.75 top-7 -bottom-3.75 w-0.5 bg-slate-100 last:hidden" />
                                <div className="flex gap-4 items-start relative">
                                  <div
                                    className={`mt-1 p-1.5 rounded-full z-10 ${isEntrada ? "bg-green-100 text-green-600" : "bg-slate-100 text-slate-600"}`}
                                  >
                                    {isEntrada ? (
                                      <LuArrowUpRight size={12} />
                                    ) : (
                                      <LuArrowDownLeft size={12} />
                                    )}
                                  </div>
                                  <div className="flex flex-col">
                                    <span
                                      className={`text-[11px] font-black uppercase tracking-tight ${isEntrada ? "text-green-700" : "text-slate-800"}`}
                                    >
                                      {formatarDataDDMMAAHHMMBR(log.created)} -{" "}
                                      {isEntrada ? "Estorno" : "Débito"}
                                    </span>
                                    <span className="text-[10px] text-slate-500 font-bold leading-tight mt-1">
                                      {log.descricao}
                                    </span>
                                  </div>
                                </div>
                                <div className="flex flex-col items-end shrink-0">
                                  <div className="flex items-center gap-1">
                                    <span
                                      className={`text-[14px] font-black italic ${isEntrada ? "text-green-600" : "text-slate-900"}`}
                                    >
                                      {isEntrada ? "+" : "-"}
                                      {Math.abs(log.quantidadeCreditos)}
                                    </span>
                                    <span className="text-[8px] font-black text-slate-400">
                                      CRED.
                                    </span>
                                  </div>
                                  <span className="text-[9px] font-black text-slate-400 uppercase italic">
                                    Saldo:{" "}
                                    {log.saldoResultante.toLocaleString(
                                      "pt-BR",
                                    )}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="p-20 text-center text-slate-300 font-black uppercase text-xs tracking-widest">
              {selectedPlacas.length === 0
                ? "Selecione as placas para consultar"
                : "Clique em consultar para buscar viagens"}
            </div>
          )}

          {hasMore && items.length > 0 && (
            <div className="p-6 bg-slate-50/50 border-t border-slate-100 flex justify-center">
              <button
                onClick={() => {
                  const next = page + 1;
                  setPage(next);
                  handleSearch(next, false);
                }}
                disabled={loading}
                className="px-8 py-3 rounded-xl border border-slate-200 text-[10px] font-black uppercase tracking-[0.2em] text-slate-900 hover:bg-white transition-all disabled:opacity-30"
              >
                {loading ? "Buscando..." : "Carregar mais ↓"}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default OperationsStatementPage;
