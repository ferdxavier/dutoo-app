import type { SolicitacaoResponse } from "@dutoo/core";
import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  LuArrowLeft,
  LuCircleCheck,
  LuGlobe,
  LuLoader,
  LuMapPin,
  LuNavigation,
  LuSearch,
  LuUsers,
  LuX,
} from "react-icons/lu";
import AnttServiceManager from "../../services/api/AnttServiceManager";

interface IndexModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (solicitacao: SolicitacaoResponse) => void;
  userPlacas: string[];
}

export const SolicitacaoIndexModal = ({
  isOpen,
  onClose,
  onConfirm,
  userPlacas,
}: IndexModalProps) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [searchPlaca, setSearchPlaca] = useState("");
  const [placaAlvo, setPlacaAlvo] = useState("");
  const [confirmandoId, setConfirmandoId] = useState<string | null>(null);
  const [cacheSolicitacoes, setCacheSolicitacoes] = useState<
    Map<string, SolicitacaoResponse[]>
  >(new Map());

  // Ref para acessar o estado atualizado dentro do callback assíncrono do stream
  const cacheRef = useRef(cacheSolicitacoes);
  useEffect(() => {
    cacheRef.current = cacheSolicitacoes;
  }, [cacheSolicitacoes]);

  // Ciclo de Vida: Reset total ao fechar
  useEffect(() => {
    if (!isOpen) {
      setStep(1);
      setSearchPlaca("");
      setPlacaAlvo("");
      setConfirmandoId(null);
      setCacheSolicitacoes(new Map());
    }
  }, [isOpen]);

  const filteredPlacas = useMemo(() => {
    const term = searchPlaca.toUpperCase();
    return userPlacas
      .filter((p) => p.includes(term))
      .sort((a, b) => {
        // Se uma das placas for a busca exata, ela sobe para o topo
        if (a === term) return -1;
        if (b === term) return 1;
        // Caso contrário, ordena por ordem alfabética comum
        return a.localeCompare(b);
      });
  }, [userPlacas, searchPlaca]);

  // Função para lidar com o clique na viagem
  const handleSelectViagem = (viagem: SolicitacaoResponse) => {
    if (viagem.detalhes) {
      // Se já tem detalhes, vai direto
      onConfirm(viagem);
      onClose();
    } else {
      // Se não tem, marca como "em espera"
      setConfirmandoId(viagem.numSolicitacao);
      toast.loading("Aguardando detalhes finais...", {
        id: "wait-details",
        duration: 2000,
      });
    }
  };

  // Monitora se o item que o usuário clicou recebeu os detalhes
  useEffect(() => {
    if (confirmandoId) {
      const listaAtual = cacheSolicitacoes.get(placaAlvo) || [];
      const viagemAtualizada = listaAtual.find(
        (v) => v.numSolicitacao === confirmandoId,
      );

      if (viagemAtualizada?.detalhes) {
        toast.success("Detalhes carregados!", { id: "wait-details" });
        onConfirm(viagemAtualizada);
        onClose();
      }
    }
  }, [cacheSolicitacoes, confirmandoId, placaAlvo, onConfirm, onClose]);

  const buscarSolicitacoesParaPlaca = async (placa: string) => {
    // 1. Verificação de Cache
    if (cacheSolicitacoes.has(placa)) {
      setPlacaAlvo(placa);
      setStep(2);
      return;
    }

    setLoading(true);
    setPlacaAlvo(placa);

    // 🔥 Objeto de controle para sincronizar os callbacks do stream
    const syncState = {
      erroOcorrido: false,
      houveErroFatal: false,
      recebeuDadosBase: false,
      totalEncontrado: 0,
    };

    try {
      await AnttServiceManager.obterViagensStream(
        // --- 1. onChunk ---
        (chunk, isDetailsUpdate = false) => {
          if (chunk.length > 0 && !isDetailsUpdate) {
            syncState.recebeuDadosBase = true;
            syncState.totalEncontrado += chunk.length; // <-- Soma aqui
          }

          setCacheSolicitacoes((prev) => {
            const currentList = prev.get(placa) || [];
            const map = new Map(
              currentList.map((item) => [item.numSolicitacao, item]),
            );

            chunk.forEach((newItem) => {
              if (isDetailsUpdate) {
                const existing = map.get(newItem.numSolicitacao);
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

          // Se recebemos dados básicos, já podemos liberar o usuário
          if (syncState.recebeuDadosBase) {
            setLoading(false);
            setStep(2);
          }
        },

        // --- 2. onFinished ---
        () => {
          //console.log("🏁 [Busca Individual] Finalizado para placa:", placa);
          setLoading(false);

          if (syncState.houveErroFatal || syncState.erroOcorrido) return;

          // AGORA USAMOS O SYNCSTATE:
          if (syncState.totalEncontrado === 0) {
            toast.error(
              `Nenhuma viagem ativa encontrada para a placa ${placa}`,
              { id: `empty-${placa}` },
            );
            setStep(1);
          } else {
            // Se chegou aqui e o step ainda não mudou no onChunk, garantimos o step 2
            setStep(2);
          }
        },

        // --- 3. onError ---
        (errorData: any) => {
          console.error("❌ [Busca Individual] Erro:", errorData);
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
              msg = "Placa não vinculada à empresa ou erro na ANTT.";
            }
            toast.error(`Falha na consulta: ${msg}`, {
              id: `err-${placa}`,
              icon: "🚫",
            });
          }

          setStep(1);
        },

        [placa],
        "pendente",
        2, // BATCH_SIZE_REDUZIDO
      );
    } catch (error: any) {
      setLoading(false);
      setStep(1);

      // 🔥 Se for o erro de bloqueio que já tratamos no onError, não fazemos nada
      if (error.message === "BLOQUEIO_MIDDLEWARE") {
        console.warn("🛑 Fluxo de busca interrompido por Middleware.");
        return;
      }

      console.error("💥 Erro crítico na comunicação:", error);
      const msg =
        error.status === 401 ? "Sessão expirada." : "Erro de conexão.";
      toast.error(msg, { id: "critical-error" });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-1000 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-all"
        onClick={onClose}
      />

      <div className="bg-white rounded-4xl border border-slate-100 shadow-2xl w-full max-w-sm relative z-10 overflow-hidden flex flex-col h-130 animate-in zoom-in-95 duration-300">
        {/* HEADER FIXO */}
        <div className="p-6 pb-4 flex justify-between items-center shrink-0 bg-white">
          <div className="flex items-center gap-3">
            {step === 2 && (
              <button
                onClick={() => setStep(1)}
                className="p-2 bg-slate-50 hover:bg-slate-100 rounded-xl text-slate-600 transition-all active:scale-90"
              >
                <LuArrowLeft size={16} />
              </button>
            )}
            <div>
              <h3 className="text-xl font-black uppercase italic tracking-tighter leading-none text-slate-800">
                Buscador de viagem
              </h3>
              <p className="text-[9px] font-black text-blue-500 uppercase tracking-widest mt-1">
                {step === 1
                  ? "Localizar por Placa, (apenas pendentes)"
                  : `Resultados para ${placaAlvo}`}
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

        {/* ÁREA DE PESQUISA FIXA (Step 1) */}
        {step === 1 && (
          <div className="px-6 pb-4 shrink-0 bg-white">
            <div className="relative group">
              <LuSearch
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors"
                size={14}
              />
              <input
                autoFocus
                className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-transparent rounded-2xl text-[11px] font-black outline-none focus:bg-white focus:border-slate-200 uppercase transition-all"
                placeholder="FILTRAR PLACA..."
                value={searchPlaca}
                onChange={(e) => setSearchPlaca(e.target.value.toUpperCase())}
              />
              {searchPlaca && (
                <button
                  onClick={() => setSearchPlaca("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-300 hover:text-slate-600 transition-colors"
                >
                  <LuX size={14} />
                </button>
              )}
            </div>
          </div>
        )}

        {/* CONTEÚDO ROLÁVEL */}
        <div className="px-6 flex-1 overflow-y-auto scrollbar-none pb-6">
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
                  {loading && placaAlvo === p && (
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
              {(cacheSolicitacoes.get(placaAlvo) || []).map((s) => {
                const det = s.detalhes?.viagem;
                const isWaiting = confirmandoId === s.numSolicitacao;

                return (
                  <button
                    key={s.numSolicitacao}
                    disabled={isWaiting}
                    onClick={() => handleSelectViagem(s)}
                    className={`w-full p-4 rounded-3xl border transition-all text-left group shadow-sm hover:shadow-md relative overflow-hidden ${
                      isWaiting
                        ? "bg-blue-50 border-blue-200 ring-2 ring-blue-500/20"
                        : "bg-slate-50 border-slate-100 hover:border-blue-500/40 hover:bg-white"
                    }`}
                  >
                    {isWaiting && (
                      <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 animate-pulse" />
                    )}

                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[11px] font-black text-slate-900">
                        {s.placa} | #{s.numSolicitacao}
                      </span>
                      {isWaiting ? (
                        <LuLoader
                          size={12}
                          className="animate-spin text-blue-500"
                        />
                      ) : (
                        <div
                          className={`h-2 w-2 rounded-full ${s.detalhes ? "bg-green-500" : "bg-slate-300"}`}
                        />
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-600">
                        <LuMapPin
                          size={10}
                          className={
                            isWaiting ? "text-blue-500" : "text-slate-400"
                          }
                        />
                        <span className="truncate uppercase">
                          {det?.municipioOrigem?.split("-")[1] ||
                            "CARREGANDO..."}{" "}
                          →{" "}
                          {det?.municipioDestino?.split("-")[1] ||
                            "CARREGANDO..."}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-[9px] font-black text-slate-400 uppercase">
                        <span className="flex items-center gap-1">
                          <LuUsers size={9} /> {det?.qtdePessoas || "0"} Pax
                        </span>
                        <span className="flex items-center gap-1">
                          <LuNavigation size={9} /> {det?.hrInicio}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* FOOTER FIXO */}
        <div className="p-6 bg-slate-50/50 border-t border-slate-50 shrink-0">
          <button
            disabled={true}
            className="w-full py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] bg-white border border-slate-200 text-slate-300 flex items-center justify-center gap-2"
          >
            {confirmandoId ? (
              <>
                <LuLoader size={14} className="animate-spin text-blue-500" />
                Sincronizando Detalhes...
              </>
            ) : step === 1 ? (
              <>
                <LuGlobe size={14} />
                Aguardando Placa
              </>
            ) : (
              <>
                <LuCircleCheck size={14} />
                Selecione para Indexar
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
