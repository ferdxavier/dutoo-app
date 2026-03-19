import { LuZap } from "react-icons/lu";

interface ConfirmTravaIAModalProps {
  setShowIAModal: (value: boolean) => void;
  handleExtrairPassageirosIA: () => void;
}

export function ConfirmTravaIAModal({
  setShowIAModal,
  handleExtrairPassageirosIA,
}: ConfirmTravaIAModalProps) {
  return (
    <>
      <div className="fixed inset-0 z-110 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
        <div className="bg-white rounded-[40px] w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in-95 border border-slate-100">
          <div className="p-8 text-center">
            <div className="mx-auto w-16 h-16 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center mb-6">
              <LuZap size={32} className="animate-pulse" />
            </div>

            <h4 className="text-xl font-black text-slate-800 italic uppercase tracking-tighter">
              Confirmar Extração?
            </h4>

            <p className="text-[11px] font-medium text-slate-500 mt-4 leading-relaxed uppercase tracking-wide">
              Esta ação utiliza créditos da{" "}
              <strong className="text-blue-600">Inteligência Artificial</strong>
              . Certifique-se de que os arquivos estão legíveis para evitar
              erros.
            </p>

            <div className="grid gap-3 mt-8">
              <button
                onClick={() => {
                  setShowIAModal(false);
                  handleExtrairPassageirosIA();
                }}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-[11px] italic hover:bg-blue-600 transition-all shadow-lg active:scale-95"
              >
                Sim, Iniciar Processamento
              </button>

              <button
                onClick={() => setShowIAModal(false)}
                className="w-full py-4 bg-white text-slate-400 rounded-2xl font-black uppercase text-[10px] hover:text-slate-600 transition-all"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
