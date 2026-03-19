import { useState } from "react";
import { LuCircleAlert, LuCircleCheck, LuInfo, LuZap } from "react-icons/lu";

interface ConfirmSyncPassengerModalProps {
  stats: { total: number; colos: number };
  setShowConfirmModal: (value: boolean) => void;
  handleFinalizarDigitalizacao: (
    sobrescrever: boolean,
    extras?: number,
  ) => void;
  podeComplementar: boolean;
  meta: number;
}

export function ConfirmSyncPassengerModal({
  stats,
  setShowConfirmModal,
  handleFinalizarDigitalizacao,
  podeComplementar,
  meta,
}: ConfirmSyncPassengerModalProps) {
  const diferencaMeta = Math.max(0, meta - stats.total);
  const [ativo, setAtivo] = useState(false);
  const [quantidade, setQuantidade] = useState(diferencaMeta);

  return (
    <div className="fixed inset-0 z-1000 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      {/* h-[520px] e max-w-[380px] para manter o tamanho fixo e robusto */}
      <div
        className={`bg-white rounded-[32px] w-full max-w-[400px] ${podeComplementar ? "h-[510px]" : "h-[430px]"} shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 border border-slate-100`}
      >
        <div className="p-7 text-center flex-1 flex flex-col justify-between">
          {/* Topo */}
          <div>
            <div className="mx-auto w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-2">
              <LuZap size={24} />
            </div>

            <h4 className="text-[22px] font-black text-slate-800 italic uppercase tracking-tighter">
              Sincronizar ANTT
            </h4>

            <div className="mt-1 flex items-center justify-center gap-2 text-slate-400">
              <LuInfo size={14} />
              <p className="text-[11px] font-bold uppercase tracking-wide">
                Rascunho: <span className="text-slate-800">{stats.total}</span>{" "}
                / Meta: {meta}
              </p>
            </div>
          </div>

          {/* ÁREA DE INTELIGÊNCIA: Tamanho Fixo */}
          {podeComplementar && (
            <div
              className={`rounded-3xl border-2 py-3 px-4 transition-all h-[80px] flex items-center justify-between ${
                ativo
                  ? "border-blue-600 bg-blue-50/50 shadow-lg shadow-blue-50"
                  : "border-slate-100 bg-slate-50 opacity-60"
              }`}
            >
              <div
                className="text-left flex-1 cursor-pointer"
                onClick={() => setAtivo(!ativo)}
              >
                <p
                  className={`text-[10px] font-black uppercase italic ${ativo ? "text-blue-600" : "text-slate-400"}`}
                >
                  Inteligência de Carga
                </p>
                <p className="text-[13px] font-bold text-slate-700 leading-tight">
                  Completar até ?
                </p>
              </div>

              <div className="flex flex-col items-end gap-2">
                {/* Switch Minimalista */}
                <div
                  onClick={() => setAtivo(!ativo)}
                  className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${ativo ? "bg-blue-600" : "bg-slate-300"}`}
                >
                  <div
                    className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${ativo ? "left-6" : "left-1"}`}
                  />
                </div>

                {/* Input Numérico Direto (sem botões +/-) */}
                <div className="relative">
                  <input
                    type="number"
                    disabled={!ativo}
                    value={quantidade}
                    onChange={(e) => setQuantidade(Number(e.target.value))}
                    className={`w-16 text-center bg-white border rounded-lg px-2 py-1 font-black text-sm outline-none transition-all ${
                      ativo
                        ? "border-blue-300 text-blue-700 shadow-sm"
                        : "border-transparent text-slate-300 bg-transparent"
                    }`}
                  />
                </div>
              </div>
            </div>
          )}

          {/* BOTÕES DE AÇÃO: Com descrições completas */}
          <div className="grid gap-3">
            <button
              onClick={() =>
                handleFinalizarDigitalizacao(false, ativo ? quantidade : 0)
              }
              className="flex items-center justify-between p-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl transition-all shadow-lg shadow-emerald-50 group active:scale-95"
            >
              <div className="text-left">
                <span className="block text-xs font-black uppercase italic">
                  Manter Rascunho
                </span>
                <span className="text-[10px] opacity-70 font-bold uppercase">
                  Adicionar à lista atual
                </span>
              </div>
              <LuCircleCheck
                size={24}
                className="opacity-40 group-hover:opacity-100"
              />
            </button>

            <button
              onClick={() =>
                handleFinalizarDigitalizacao(true, ativo ? quantidade : 0)
              }
              className="flex items-center justify-between p-5 bg-slate-900 hover:bg-red-600 text-white rounded-2xl transition-all active:scale-95 group shadow-lg shadow-slate-200"
            >
              <div className="text-left">
                <span className="block text-xs font-black uppercase italic">
                  Limpar tudo
                </span>
                <span className="text-[10px] opacity-50 font-bold uppercase">
                  Sobrescrever lista na ANTT
                </span>
              </div>
              <LuCircleAlert
                size={24}
                className="opacity-30 group-hover:opacity-100"
              />
            </button>
          </div>

          {/* Botão Cancelar na base */}
          <button
            onClick={() => setShowConfirmModal(false)}
            className="w-full py-2 text-[10px] font-black uppercase text-slate-300 hover:text-red-500 tracking-[0.2em] transition-colors"
          >
            Cancelar e Voltar
          </button>
        </div>
      </div>
    </div>
  );
}
