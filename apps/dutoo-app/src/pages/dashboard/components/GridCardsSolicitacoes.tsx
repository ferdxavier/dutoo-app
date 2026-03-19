import { getSiglaByCodigo, type SolicitacaoResponse } from "@dutoo/core";
import type { Transition } from "framer-motion";
import { AnimatePresence, motion } from "framer-motion";
import {
  LuArchive,
  LuBuilding2,
  LuCalendar,
  LuCar,
  LuCircleCheck,
  LuDownload,
  LuLoaderCircle,
  LuMapPin,
  LuPlus,
  LuSearch,
  LuUsers,
} from "react-icons/lu";
import { useNavigate } from "react-router-dom";

interface GridCardsSolicitacoesProps {
  filteredCards: SolicitacaoResponse[];
  handleDownloadPdf: (placa: string, numSolicitacao: string) => Promise<void>;
  selectedItems: string[];
  toggleSelectItem: (id: string) => void;
  generateDocSolicitacaoId: string | null;
}

const springTransition: Transition = {
  type: "spring",
  stiffness: 120,
  damping: 20,
  mass: 1,
};

export function GridCardsSolicitacoes({
  filteredCards,
  handleDownloadPdf,
  selectedItems,
  toggleSelectItem,
  generateDocSolicitacaoId,
}: GridCardsSolicitacoesProps) {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <AnimatePresence mode="popLayout">
        {filteredCards.map((viagem) => {
          const isCancelada = viagem.situacao
            .toUpperCase()
            .includes("CANCELADA");

          const isSelected = selectedItems.includes(viagem.numSolicitacao);

          const situacaoFormatada = viagem.situacao
            .replace(/_/g, " ")
            .replace(/[^\w\sÀ-ú]/gi, "")
            .toUpperCase();

          return (
            <motion.div
              layout
              key={viagem.numSolicitacao}
              transition={springTransition}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={() => toggleSelectItem(viagem.numSolicitacao)}
              className={`bg-white rounded-3xl border p-5 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 flex flex-col relative overflow-hidden cursor-pointer transition-all duration-300 ${
                isSelected
                  ? "border-blue-500 ring-2 ring-blue-500 ring-inset"
                  : "border-slate-100"
              } ${isCancelada ? "opacity-70" : ""}`}
            >
              {/* INDICADOR DE SELEÇÃO ELEVADO */}
              {isSelected && (
                <div className="absolute top-2 right-2 z-20 animate-in zoom-in duration-300">
                  <div className="relative group">
                    <div className="absolute inset-0 bg-blue-500/40 blur-md rounded-full -z-10" />
                    <div className="bg-white rounded-full border-2 border-white shadow-md flex items-center justify-center">
                      <LuCircleCheck
                        size={24}
                        fill="currentColor"
                        className="text-white fill-blue-500 drop-shadow-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* CABEÇALHO - Margem reduzida para mb-2 */}
              <div className="flex justify-between items-start mb-3">
                <div className="flex gap-4">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1 text-slate-400">
                      <LuCar size={12} />
                      <span className="text-[9px] font-black uppercase tracking-widest italic">
                        Placa
                      </span>
                    </div>
                    <span className="font-black text-slate-800 text-base tracking-tighter leading-none">
                      {viagem.placa}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1 text-slate-400">
                      <LuArchive size={12} />
                      <span className="text-[9px] font-black uppercase tracking-widest italic">
                        Solicitação
                      </span>
                    </div>
                    <span className="font-black text-slate-800 text-base tracking-tighter leading-none">
                      {viagem.numSolicitacao}
                    </span>
                  </div>
                </div>

                <div
                  className={`px-4 py-1.5 rounded-lg ${viagem.situacao === "em_aprovacao" ? "text-[9.5px]" : "text-[10px]"} font-black uppercase tracking-tighter ${
                    isCancelada
                      ? "bg-red-50 text-red-600"
                      : viagem.situacao.toLowerCase().includes("emitida")
                        ? "bg-green-50 text-green-600"
                        : "bg-amber-50 text-amber-600"
                  }`}
                >
                  {situacaoFormatada}
                </div>
              </div>

              {/* CONTRATANTE - Em linha para economizar altura (Y) */}
              <div className="flex items-center gap-2 mb-2">
                <div className="flex items-center gap-1 text-slate-400 min-w-fit">
                  <LuBuilding2 size={11} />
                  <span className="text-[8px] font-black uppercase tracking-widest italic">
                    CONTRATANTE:
                  </span>
                </div>

                {viagem.detalhes ? (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-[10px] font-bold text-slate-500 truncate uppercase pr-3"
                  >
                    {viagem?.detalhes?.contratante?.nome || "Não informado"}
                  </motion.span>
                ) : isCancelada ? (
                  <span className="text-[10px] font-bold text-slate-300 italic uppercase">
                    ---
                  </span>
                ) : (
                  <div className="h-2.5 w-32 bg-slate-100 animate-pulse rounded" />
                )}
              </div>

              {/* CORPO */}
              <motion.div layout="position" className="space-y-2 flex-1">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-slate-50 rounded-lg text-slate-400">
                    <LuMapPin size={14} />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    {viagem.detalhes ? (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="truncate"
                      >
                        <span className="text-[11px] font-black text-slate-700">
                          {(() => {
                            const city =
                              viagem?.detalhes?.viagem?.municipioOrigem?.split(
                                "-",
                              )[1] || "---";
                            const uf = getSiglaByCodigo(
                              viagem?.detalhes?.viagem?.ufOrigemCod,
                            );
                            return `${city.substring(0, 15)}-${uf}`;
                          })()}
                          <span className="mx-1 text-slate-300">→</span>
                        </span>
                        <span className="text-[11px] font-black text-slate-700">
                          {(() => {
                            const city =
                              viagem?.detalhes?.viagem?.municipioDestino?.split(
                                "-",
                              )[1] || "---";
                            const uf = getSiglaByCodigo(
                              viagem?.detalhes?.viagem?.ufDestinoCod,
                            );
                            return `${city.substring(0, 15)}-${uf}`;
                          })()}
                        </span>
                      </motion.div>
                    ) : isCancelada ? (
                      <span className="text-[11px] font-bold text-slate-300 italic">
                        Viagem cancelada
                      </span>
                    ) : (
                      <div className="h-3 w-3/4 bg-slate-50 animate-pulse rounded" />
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-slate-50 rounded-lg text-slate-400">
                    <LuCalendar size={14} />
                  </div>
                  <div className="flex flex-col flex-1">
                    {viagem.detalhes ? (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-[11px] font-black text-slate-700"
                      >
                        {viagem?.detalhes?.viagem?.dtInicio} •{" "}
                        {viagem?.detalhes?.viagem?.hrInicio}
                      </motion.span>
                    ) : isCancelada ? (
                      <span className="text-[11px] font-bold text-slate-300 italic">
                        --/--/----
                      </span>
                    ) : (
                      <div className="h-3 w-1/2 bg-slate-50 animate-pulse rounded" />
                    )}
                  </div>
                </div>
              </motion.div>

              {/* RODAPÉ */}
              <motion.div
                layout="position"
                className="mt-4 pt-3 border-t border-dashed border-slate-100 space-y-2"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-400 italic">
                    Tipo:{" "}
                    {viagem.tipo === "1"
                      ? "NORMAL"
                      : viagem.tipo === "5"
                        ? "Art. 37 Inciso I"
                        : "EXTRA"}
                  </span>
                  <div className="flex items-center gap-1.5 text-slate-700 bg-slate-50 border border-slate-100 px-2 py-1 rounded-md">
                    <LuUsers size={10} className="text-slate-400" />
                    <span className="text-[10px] font-black">
                      {isCancelada
                        ? "0"
                        : viagem?.detalhes?.viagem?.qtdePessoas || "0"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {viagem.situacao.toUpperCase() === "EMITIDA" && (
                    <button
                      disabled={generateDocSolicitacaoId !== null}
                      onClick={() =>
                        handleDownloadPdf(viagem.placa, viagem.numSolicitacao)
                      }
                      className="w-3/5 flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-blue-600 bg-blue-50/50 hover:bg-blue-100 transition-all border border-blue-100/50"
                    >
                      {generateDocSolicitacaoId === viagem.numSolicitacao ? (
                        <LuLoaderCircle
                          size={14}
                          className="animate-spin text-blue-600"
                        />
                      ) : (
                        <LuDownload size={14} />
                      )}
                      <span className="text-[9px] font-black uppercase tracking-wider truncate">
                        Documento
                      </span>
                    </button>
                  )}

                  <button
                    onClick={() =>
                      navigate(`/details/${viagem.numSolicitacao}`)
                    }
                    className={`flex items-center justify-center gap-2 py-2 rounded-xl text-emerald-600 bg-emerald-50/50 hover:bg-emerald-100 transition-all border border-emerald-100/50 
                    ${viagem.situacao.toUpperCase() === "PENDENTE" ? "w-2/5" : "w-full"}
                    ${viagem.situacao.toUpperCase() === "CANCELADA" ? "invisible pointer-events-none" : "visible"}`}
                  >
                    <LuSearch size={14} />
                    <span className="text-[9px] font-black uppercase tracking-wider">
                      Detalhes
                    </span>
                  </button>

                  {viagem.situacao.toUpperCase() === "PENDENTE" && (
                    <button
                      onClick={() =>
                        navigate(`/add-passenger/${viagem.numSolicitacao}`)
                      }
                      className="w-3/5 flex items-center justify-center gap-2 py-2 rounded-xl text-blue-600 bg-blue-50/50 hover:bg-blue-100 transition-all border border-blue-100/50"
                    >
                      <LuPlus size={14} />
                      <span className="text-[9px] font-black uppercase tracking-wider truncate">
                        Passageiros
                      </span>
                    </button>
                  )}
                </div>
              </motion.div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
