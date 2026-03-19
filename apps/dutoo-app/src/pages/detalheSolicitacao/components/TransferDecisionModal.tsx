import { LuArrowRight, LuCircleCheck, LuZap } from "react-icons/lu";

interface DecisionProps {
  isOpen: boolean;
  onStay: () => void;
  onSwitch: () => void;
  placaDestino: string;
}

export const TransferDecisionModal = ({
  isOpen,
  onStay,
  onSwitch,
  placaDestino,
}: DecisionProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-1000 flex items-center justify-center p-4">
      {/* Overlay mais denso para focar na decisão */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" />

      <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-xs relative z-10 overflow-hidden p-8 text-center animate-in zoom-in-95 duration-300">
        {/* Ícone de Sucesso */}
        <div className="inline-flex p-4 bg-emerald-50 text-emerald-500 rounded-3xl mb-6">
          <LuCircleCheck size={40} strokeWidth={2.5} />
        </div>

        <h3 className="text-2xl font-black italic tracking-tighter text-slate-800 leading-tight uppercase">
          Transferência <br />
          Concluída!
        </h3>

        <p className="text-[11px] font-bold text-slate-400 mt-4 leading-relaxed px-2">
          Os passageiros já estão vinculados à viagem{" "}
          <span className="text-slate-900 font-black italic">
            {placaDestino}
          </span>
          .
        </p>

        <div className="mt-8 space-y-3">
          {/* AÇÃO RECOMENDADA: FICAR */}
          <button
            onClick={onStay}
            className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-800 transition-all active:scale-95 shadow-xl shadow-slate-200"
          >
            <LuZap size={14} className="text-emerald-400" />
            Continuar nesta tela
          </button>

          {/* AÇÃO SECUNDÁRIA: TROCAR */}
          <button
            onClick={onSwitch}
            className="w-full py-4 bg-transparent text-slate-400 hover:text-emerald-600 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
          >
            Visualizar destino
            <LuArrowRight size={12} />
          </button>
        </div>

        <div className="mt-6 flex justify-center items-center gap-1 opacity-20">
          <div className="h-1 w-1 rounded-full bg-slate-400"></div>
          <div className="h-1 w-1 rounded-full bg-slate-400"></div>
          <div className="h-1 w-1 rounded-full bg-slate-400"></div>
        </div>
      </div>
    </div>
  );
};
