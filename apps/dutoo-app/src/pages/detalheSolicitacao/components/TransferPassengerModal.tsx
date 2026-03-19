import type { SolicitacaoResponse } from "@dutoo/core";
import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  LuArrowLeft,
  LuBus,
  LuCircleCheck,
  LuLoader,
  LuMapPin,
  LuSearch,
  LuX,
} from "react-icons/lu";
import AnttServiceManager from "../../../services/api/AnttServiceManager";

interface TransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  placaOrigem: string;
  onSuccess?: (solicitacao: SolicitacaoResponse) => void;
  solicitacaoOrigem: string;
  userPlacas: string[];
}

export const TransferPassengerModal = ({
  isOpen,
  onClose,
  onSuccess,
  placaOrigem,
  solicitacaoOrigem,
  userPlacas,
}: TransferModalProps) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [searchPlaca, setSearchPlaca] = useState("");
  const [placaDestino, setPlacaDestino] = useState("");
  const [confirmandoId, setConfirmandoId] = useState<string | null>(null);
  const [solicitacaoSelecionada, setSolicitacaoSelecionada] =
    useState<SolicitacaoResponse | null>(null);
  const [sobrescrever, setSobrescrever] = useState(false);
  const [cacheSolicitacoes, setCacheSolicitacoes] = useState<
    Map<string, SolicitacaoResponse[]>
  >(new Map());

  const cacheRef = useRef(cacheSolicitacoes);

  useEffect(() => {
    cacheRef.current = cacheSolicitacoes;
  }, [cacheSolicitacoes]);

  // Cleanup e Reset ao fechar
  useEffect(() => {
    if (!isOpen) {
      setStep(1);
      setSearchPlaca("");
      setPlacaDestino("");
      setSolicitacaoSelecionada(null);
      setConfirmandoId(null);
      setCacheSolicitacoes(new Map());
    }
  }, [isOpen]);

  // Monitora se a viagem que o usuário clicou recebeu os detalhes para avançar para o Step 3
  useEffect(() => {
    if (confirmandoId) {
      const lista = cacheSolicitacoes.get(placaDestino) || [];
      const encontrada = lista.find((s) => s.numSolicitacao === confirmandoId);

      if (encontrada?.detalhes) {
        setSolicitacaoSelecionada(encontrada);
        setConfirmandoId(null); // Libera a trava
        setStep(3);
      }
    }
  }, [cacheSolicitacoes, confirmandoId, placaDestino]);

  const filteredPlacas = useMemo(() => {
    const term = searchPlaca.toUpperCase();
    return userPlacas
      .filter((p) => p.includes(term))
      .sort((a, b) => {
        // Prioridade máxima se a placa for exatamente o que foi digitado
        if (a === term) return -1;
        if (b === term) return 1;
        // Ordenação alfabética para os demais resultados
        return a.localeCompare(b);
      });
  }, [userPlacas, searchPlaca]);

  const buscarSolicitacoesParaPlaca = async (placa: string) => {
    if (cacheSolicitacoes.has(placa)) {
      setPlacaDestino(placa);
      setStep(2);
      return;
    }

    setLoading(true);
    setPlacaDestino(placa);

    // 🔥 Refs locais para controle de fluxo síncrono
    const syncState = {
      erroOcorrido: false,
      houveErroFatal: false,
      recebeuDadosBase: false,
      viagensEncontradas: 0,
    };

    try {
      await AnttServiceManager.obterViagensStream(
        // 1. onChunk
        (chunk, isDetailsUpdate = false) => {
          if (chunk.length > 0 && !isDetailsUpdate) {
            syncState.recebeuDadosBase = true;
            // Soma apenas as viagens que não são a de origem
            const validasNoChunk = chunk.filter(
              (s) => s.numSolicitacao !== solicitacaoOrigem,
            ).length;
            syncState.viagensEncontradas += validasNoChunk;
          }
          setCacheSolicitacoes((prev) => {
            const currentList = prev.get(placa) || [];
            const map = new Map(currentList.map((s) => [s.numSolicitacao, s]));

            chunk.forEach((newItem) => {
              const existing = map.get(newItem.numSolicitacao);
              if (isDetailsUpdate) {
                if (existing) {
                  map.set(newItem.numSolicitacao, {
                    ...existing,
                    ...newItem,
                    detalhes: newItem.detalhes || existing.detalhes,
                  });
                }
              } else {
                map.set(newItem.numSolicitacao, newItem);
              }
            });

            return new Map(prev).set(placa, Array.from(map.values()));
          });

          // Se recebeu dados, já pode avançar o step, mas o loading continua até o finish
          if (syncState.recebeuDadosBase) {
            setStep(2);
          }
        },

        // 2. onFinished
        () => {
          setLoading(false);

          // Se houve erro fatal, interrompemos aqui
          if (syncState.houveErroFatal || syncState.erroOcorrido) return;

          // AGORA USAMOS O SYNCSTATE:
          // Se após o fim do stream, o contador de viagens válidas for 0
          if (syncState.viagensEncontradas === 0) {
            toast.error(`Nenhuma viagem disponível para destino em ${placa}`, {
              id: `empty-${placa}`,
            });
            // Opcional: só volta para o step 1 se realmente não achou nada
            setStep(1);
          } else {
            // Garante que estamos no step 2 caso o onChunk não tenha disparado antes
            setStep(2);
          }
        },

        // 3. onError
        (errorData: any) => {
          syncState.erroOcorrido = true;
          setLoading(false);

          if (errorData.fatal) {
            syncState.houveErroFatal = true;
            toast.error(errorData.error, {
              id: "fatal-error",
              icon: "🔐",
              duration: 8000,
            });
          } else {
            let msg = errorData.error;
            if (msg === "CREDENCIAIS_OU_PLACA_INVALIDA") {
              msg = "Placa sem vínculo ou erro na ANTT.";
            }
            toast.error(`Falha no veículo ${errorData.placa}: ${msg}`, {
              id: "stream-error",
            });
          }

          setStep(1);
        },

        [placa],
        "pendente",
      );
    } catch (error: any) {
      setLoading(false);
      setStep(1);

      // Só mostra erro genérico se não foi o erro de senha já tratado
      if (error.message !== "BLOQUEIO_MIDDLEWARE") {
        const msg =
          error.status === 401 ? "Sessão expirada." : "Erro de comunicação.";
        toast.error(msg, { id: "critical-error" });
      }
    }
  };

  const handleConfirmarTransferencia = async () => {
    // Garantia dupla de objeto completo
    if (!solicitacaoSelecionada || !solicitacaoSelecionada.detalhes) {
      toast.error("Aguarde o carregamento dos detalhes.");
      return;
    }

    setLoading(true);
    const loadingToast = toast.loading("Realizando a transferência...");
    try {
      const res = await AnttServiceManager.transferirPassageiros(
        placaOrigem,
        solicitacaoOrigem,
        placaDestino,
        solicitacaoSelecionada.numSolicitacao,
        sobrescrever,
      );

      if (res.success) {
        const solicitacaoComNovosPassageiros: SolicitacaoResponse = {
          ...solicitacaoSelecionada,
          detalhes: {
            ...solicitacaoSelecionada.detalhes!,
            passageiros: res.data.addItens,
          },
        };

        toast.success("Transferido com sucesso!", { id: loadingToast });
        if (onSuccess) onSuccess(solicitacaoComNovosPassageiros);
        onClose();
      } else {
        toast.error(res.error || "FALHA NA ANTT", { id: loadingToast });
      }
    } catch {
      toast.error("ERRO NA REDE", { id: loadingToast });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-1000 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm transition-all duration-500"
        onClick={onClose}
      />

      <div className="bg-white rounded-4xl border border-slate-100 shadow-2xl w-full max-w-sm relative z-10 overflow-hidden flex flex-col h-125 animate-in zoom-in-95 duration-300">
        {/* HEADER */}
        <div className="p-6 flex justify-between items-center bg-white shrink-0">
          <div className="flex items-center gap-3">
            {step > 1 && (
              <button
                onClick={() => {
                  setStep(step - 1);
                  setConfirmandoId(null);
                  setSolicitacaoSelecionada(null);
                }}
                className="p-2 bg-slate-50 hover:bg-slate-100 rounded-xl text-slate-600 transition-all active:scale-90"
              >
                <LuArrowLeft size={16} />
              </button>
            )}
            <div>
              <h3 className="text-xl font-black uppercase italic tracking-tighter leading-none text-slate-800">
                Transferir
              </h3>
              <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest mt-1">
                Enviar passageiros para {placaDestino || "outra placa"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-300 hover:text-red-500 transition-colors"
          >
            <LuX size={24} />
          </button>
        </div>

        {/* STEP 1: BUSCA */}
        {step === 1 && (
          <div className="px-6 pb-4 shrink-0 bg-white">
            <div className="relative group">
              <LuSearch
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300"
                size={14}
              />
              <input
                autoFocus
                className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-transparent rounded-2xl text-[11px] font-black outline-none focus:bg-white focus:border-slate-200 uppercase transition-all"
                placeholder="DIGITE A PLACA..."
                value={searchPlaca}
                onChange={(e) => setSearchPlaca(e.target.value.toUpperCase())}
              />
            </div>
          </div>
        )}

        {/* CONTENT */}
        <div className="px-6 flex-1 overflow-y-auto scrollbar-none pb-4">
          {step === 1 && (
            <div className="grid grid-cols-3 gap-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
              {filteredPlacas.map((p) => (
                <button
                  key={p}
                  onClick={() => buscarSolicitacoesParaPlaca(p)}
                  className="relative py-3 px-1 rounded-xl border border-slate-50 bg-slate-50 hover:bg-white hover:border-blue-500/30 transition-all active:scale-95 text-center group flex items-center justify-center overflow-hidden"
                >
                  <span className="text-[10px] font-black text-slate-600 group-hover:text-blue-700">
                    {p}
                  </span>
                  {loading && placaDestino === p && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/60">
                      <LuLoader
                        size={14}
                        className="animate-spin text-blue-500"
                      />
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3 animate-in fade-in slide-in-from-right-4 duration-300">
              {(cacheSolicitacoes.get(placaDestino) || [])
                .filter((s) => s.numSolicitacao !== solicitacaoOrigem)
                .map((s) => {
                  const det = s.detalhes?.viagem;
                  const isSyncing = confirmandoId === s.numSolicitacao;
                  return (
                    <button
                      key={s.numSolicitacao}
                      disabled={isSyncing}
                      onClick={() => {
                        if (s.detalhes) {
                          setSolicitacaoSelecionada(s);
                          setStep(3);
                        } else {
                          setConfirmandoId(s.numSolicitacao);
                        }
                      }}
                      className={`w-full p-4 rounded-3xl border transition-all text-left relative overflow-hidden ${
                        isSyncing
                          ? "bg-emerald-50 border-emerald-200"
                          : "bg-slate-50 border-slate-100 hover:bg-white hover:border-emerald-500/40"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[11px] font-black text-slate-900">
                          {s.placa} | #{s.numSolicitacao}
                        </span>
                        {isSyncing ? (
                          <LuLoader
                            size={12}
                            className="animate-spin text-emerald-500"
                          />
                        ) : (
                          <div
                            className={`h-1.5 w-1.5 rounded-full ${s.detalhes ? "bg-emerald-500" : "bg-slate-300"}`}
                          />
                        )}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-600">
                          <LuMapPin size={10} className="text-emerald-500" />
                          <span className="truncate uppercase">
                            {det?.municipioOrigem?.split("-")[1] ||
                              "CARREGANDO..."}{" "}
                            →{" "}
                            {det?.municipioDestino?.split("-")[1] ||
                              "CARREGANDO..."}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
            </div>
          )}

          {step === 3 && solicitacaoSelecionada && (
            <div className="space-y-2 animate-in fade-in zoom-in-95 duration-300">
              <div className="bg-slate-50 rounded-4xl p-6 border border-slate-100 text-center">
                <div className="inline-flex p-3 bg-white rounded-2xl text-emerald-500 mb-2">
                  <LuBus size={24} />
                </div>
                <h4 className="text-2xl font-black italic text-slate-800 uppercase leading-none">
                  {placaDestino}
                </h4>
                <p className="text-[10px] font-black text-emerald-600 mt-2 uppercase tracking-widest">
                  Destino da Transferência
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setSobrescrever(false)}
                  className={`py-4 rounded-2xl font-black text-[10px] uppercase transition-all border-2 ${!sobrescrever ? "bg-slate-800 border-slate-800 text-white" : "bg-white border-slate-100 text-slate-400"}`}
                >
                  Mesclar Dados
                </button>
                <button
                  onClick={() => setSobrescrever(true)}
                  className={`py-4 rounded-2xl font-black text-[10px] uppercase transition-all border-2 ${sobrescrever ? "bg-emerald-600 border-emerald-600 text-white" : "bg-white border-slate-100 text-slate-400"}`}
                >
                  Limpar Antigos
                </button>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="p-8 bg-white border-t border-slate-50 shrink-0">
          <button
            onClick={step === 3 ? handleConfirmarTransferencia : () => {}}
            disabled={loading || step < 3}
            className={`w-full py-5 rounded-[22px] font-black uppercase tracking-[0.2em] text-[11px] flex items-center justify-center gap-3 transition-all ${
              step === 3
                ? "bg-slate-900 text-white shadow-xl"
                : "bg-slate-100 text-slate-300"
            }`}
          >
            {loading ? (
              <LuLoader className="animate-spin" size={18} />
            ) : (
              <LuCircleCheck size={18} />
            )}
            {confirmandoId
              ? "Sincronizando..."
              : step === 3
                ? "Executar Agora"
                : "Selecione a Viagem"}
          </button>
        </div>
      </div>
    </div>
  );
};
