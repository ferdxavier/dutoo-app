import { LuTriangleAlert } from "react-icons/lu";

export interface ModalConfirmProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  isDanger?: boolean;
}

export interface ConfirmDialogProps {
  showModal: boolean;
  modalConfirm: ModalConfirmProps;
  setModalConfirm: (value: ModalConfirmProps) => void;
}

export function ConfirmDialog({
  showModal,
  setModalConfirm,
  modalConfirm,
}: ConfirmDialogProps) {
  const handleClose = () => setModalConfirm({ ...modalConfirm, isOpen: false });

  // Botão de Cancelar
  const CancelButton = (
    <button
      onClick={handleClose}
      className={`flex-1 px-6 py-4 text-[10px] font-black uppercase tracking-widest transition-colors ${
        modalConfirm.isDanger
          ? "bg-slate-900 text-white hover:bg-slate-800" // No perigo, o cancelar ganha destaque
          : "text-slate-400 hover:bg-slate-50"
      }`}
    >
      Cancelar
    </button>
  );

  // Botão de Confirmar
  const ConfirmButton = (
    <button
      onClick={modalConfirm.onConfirm}
      className={`flex-1 px-6 py-4 text-[10px] font-black uppercase tracking-widest transition-colors ${
        modalConfirm.isDanger
          ? "text-slate-400 hover:bg-slate-50" // No perigo, o confirmar fica discreto
          : "bg-slate-900 text-white hover:bg-slate-800"
      }`}
    >
      Confirmar
    </button>
  );

  return (
    <>
      {showModal && (
        <div className="fixed inset-0 z-1000 flex items-center justify-center p-1 animate-in fade-in duration-200">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={handleClose}
          />
          <div className="bg-white rounded-4xl shadow-2xl w-full max-w-sm relative z-10 overflow-hidden border border-slate-100 animate-in zoom-in-95 duration-200">
            <div className="p-6 text-center">
              <div
                className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
                  modalConfirm.isDanger
                    ? "bg-red-50 text-red-500"
                    : "bg-blue-50 text-blue-500"
                }`}
              >
                <LuTriangleAlert size={32} />
              </div>
              <h3 className="text-xl font-black text-slate-800 uppercase italic tracking-tighter mb-2">
                {modalConfirm.title}
              </h3>
              <p className="text-sm font-bold text-slate-500 leading-relaxed">
                {modalConfirm.message}
              </p>
            </div>

            <div className="flex border-t border-slate-50">
              {/* Inversão de posição e estilo baseada no perigo */}
              {modalConfirm.isDanger ? (
                <>
                  {ConfirmButton}
                  {CancelButton}
                </>
              ) : (
                <>
                  {CancelButton}
                  {ConfirmButton}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
