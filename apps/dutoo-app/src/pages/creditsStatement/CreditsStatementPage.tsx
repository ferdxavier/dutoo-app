import type { ICreditsLog } from "@dutoo/core";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { LuFileDown, LuHistory, LuSearch } from "react-icons/lu";
import { useParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { handleExportStatementPDF } from "../../genaretorDocs/handleExportStatementPDF";
import GeneralServiceManager from "../../services/api/GeneralServiceManager";
import { formatarDataDDMMAAHHMMBR } from "../../utis/formators/formatarDataDDMMAAHHMMBR";
import { formatCurrencyBRL } from "../../utis/formators/formatorsMoeda";

type TipoFiltro = "entrada" | "saida" | "todos" | undefined;

const CompactStatementPage: React.FC = () => {
  const { user } = useAuth();
  const { type } = useParams<{ type: string }>(); // Pegamos o type da URL

  // Lógica para definir o inicial:
  // Se o type da URL for válido, usa ele. Caso contrário, padrão "saida".
  const getInitialTipo = (): TipoFiltro => {
    if (type === "entrada" || type === "saida" || type === "todos")
      return type as TipoFiltro;
    return "todos"; // Seu padrão atual
  };

  const getTodayStr = () => new Date().toISOString().split("T")[0];
  const getThirtyDaysAgoStr = () => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split("T")[0];
  };

  const [logs, setLogs] = useState<ICreditsLog[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  // Estados dos Filtros
  const [filtroTipo, setFiltroTipo] = useState<TipoFiltro>(getInitialTipo());
  const [fromDate, setFromDate] = useState<string>(getThirtyDaysAgoStr());
  const [toDate, setToDate] = useState<string>(getTodayStr());

  // 1. Função de busca principal (Só dispara no boot ou no clique do botão)
  const handleSearch = useCallback(
    async (pageNum: number = 1, isNewSearch: boolean = true) => {
      setLoading(true);
      if (isNewSearch) setPage(1);

      try {
        const res = await GeneralServiceManager.getStatement(pageNum, 10, {
          tipo: filtroTipo === "todos" ? undefined : filtroTipo,
          from: fromDate || undefined,
          to: toDate || undefined,
        });

        if (res.success) {
          setLogs((prev) =>
            isNewSearch ? res.data.items : [...prev, ...res.data.items],
          );
          setHasMore(res.data.page < res.data.totalPages);
        }
      } catch (err) {
        toast.error("Erro ao carregar dados.");
      } finally {
        setLoading(false);
      }
    },
    [filtroTipo, fromDate, toDate],
  );

  const [searchTerm, setSearchTerm] = useState("");

  // Filtra os logs em tempo real baseado na descrição (que contém placa e número da solicitação)
  const filteredLogs = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return logs;

    return logs.filter(
      (log) =>
        log.descricao.toLowerCase().includes(term) ||
        formatCurrencyBRL(log.valorFinanceiro).toString().includes(term),
    );
  }, [logs, searchTerm]);

  // 2. ÚNICO GATILHO AUTOMÁTICO: Ao montar a página
  useEffect(() => {
    if (user?.id) {
      handleSearch(1, true);
    }
  }, [user?.id]);

  const handleFullExport = async () => {
    setLoading(true);
    try {
      const res = await GeneralServiceManager.getStatement(1, 1000, {
        tipo: undefined,
        from: fromDate || undefined,
        to: toDate || undefined,
      });
      if (res.success && res.data.items.length > 0) {
        handleExportStatementPDF(res.data.items, user, {
          tipo: filtroTipo,
          from: fromDate,
          to: toDate,
        });
      } else {
        toast.error("Sem dados para o período.");
      }
    } catch (err) {
      toast.error("Erro ao processar relatório.");
    } finally {
      setLoading(false);
    }
  };

  const inputDateStyle =
    "w-full h-10.5 bg-slate-50 border border-slate-200 rounded-xl px-3 text-xs font-bold outline-none focus:ring-2 focus:ring-slate-900/10 transition-all cursor-pointer";

  return (
    <div className="p-2 max-w-6xl mx-auto space-y-4">
      {/* CABEÇALHO E FILTROS */}
      <section className="bg-white rounded-4xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white shadow-lg">
              <LuHistory size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-800 uppercase italic tracking-tighter leading-none">
                Extrato
              </h1>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                Movimentações de Créditos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-right">
            <button
              onClick={handleFullExport}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 text-[10px] font-black uppercase tracking-widest hover:bg-blue-100 transition-all disabled:opacity-50"
            >
              <LuFileDown size={16} />
              PDF
            </button>
            <div>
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
        </div>

        <div className="pt-6 border-t border-dashed border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          {/* SELETOR DE TIPO */}
          <div className="lg:col-span-4 space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
              Tipo de Movimentação
            </label>
            <div className="flex gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200 h-10.5">
              {[
                { label: "Todos", value: "todos" },
                { label: "Entradas", value: "entrada" },
                { label: "Saídas", value: "saida" },
              ].map((f) => (
                <button
                  key={f.label}
                  onClick={() => setFiltroTipo(f.value as any)}
                  className={`flex-1 text-[9px] font-black uppercase rounded-lg transition-all ${
                    filtroTipo === f.value
                      ? "bg-white text-slate-900 shadow-sm border border-slate-200/50"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* DATAS */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-3">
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

          {/* BOTÃO BUSCAR */}
          <div className="lg:col-span-2">
            <button
              onClick={() => handleSearch(1, true)}
              disabled={loading}
              className="w-full h-10.5 bg-slate-900 text-white rounded-xl flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all disabled:opacity-50 active:scale-95"
            >
              <LuSearch size={16} />
              Consultar
            </button>
          </div>
        </div>
      </section>

      {/* LISTAGEM */}
      {/* LISTAGEM */}
      <div className="bg-white rounded-4xl border border-slate-200 shadow-sm overflow-hidden min-h-125">
        {/* BARRA DE PESQUISA LOCAL */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/30">
          <div className="relative max-w-md mx-auto">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <LuSearch size={16} />
            </div>
            <input
              type="text"
              placeholder="Pesquisar por placa ou solicitação..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 pl-10 pr-10 bg-white border border-slate-200 rounded-2xl text-[11px] font-bold outline-none focus:ring-2 focus:ring-slate-900/5 transition-all shadow-xs"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-lg bg-slate-100 text-slate-400 hover:bg-rose-50 hover:text-rose-500 transition-all"
              >
                <span className="text-[10px] font-black">✕</span>
              </button>
            )}
          </div>
        </div>

        {loading && page === 1 ? (
          <div className="p-20 text-center animate-pulse text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">
            Sincronizando extrato...
          </div>
        ) : filteredLogs.length > 0 ? (
          // USANDO A LISTA FILTRADA AQUI
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className="border-b border-slate-50 last:border-0 flex items-center justify-between py-1.5 px-6 hover:bg-slate-50/50 transition-all"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center text-lg font-black border transition-all ${
                    log.tipo === "entrada"
                      ? "bg-green-50 text-green-600 border-green-100/50 shadow-sm shadow-green-100"
                      : "bg-slate-50 text-slate-400 border-slate-200/50 shadow-sm"
                  }`}
                >
                  {log.tipo === "entrada" ? "↓" : "↑"}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-tight leading-none">
                      {log.descricao}
                    </h4>
                    {log.valorFinanceiro > 0 && (
                      <span className="text-[9px] font-black px-2 py-0.5 rounded bg-blue-50 text-blue-600 border border-blue-100">
                        {formatCurrencyBRL(log.valorFinanceiro)}
                      </span>
                    )}
                  </div>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1.5">
                    {formatarDataDDMMAAHHMMBR(log.created)}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div
                  className={`text-xl font-black italic tracking-tighter leading-none ${
                    log.tipo === "entrada" ? "text-green-600" : "text-slate-900"
                  }`}
                >
                  {log.tipo === "entrada" ? "+" : "-"}
                  {Math.abs(log.quantidadeCreditos)}
                </div>
                <span className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">
                  Saldo: {log.saldoResultante}
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="p-20 text-center text-slate-300 font-black uppercase text-xs tracking-widest">
            {searchTerm
              ? "Nenhum resultado para esta busca"
              : "Nenhum registro encontrado no período"}
          </div>
        )}

        {/* CARREGAR MAIS - Oculto durante a pesquisa para evitar confusão de paginação */}
        {!searchTerm && hasMore && logs.length > 0 && (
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
              {loading ? "Sincronizando..." : "Carregar mais registros ↓"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompactStatementPage;
