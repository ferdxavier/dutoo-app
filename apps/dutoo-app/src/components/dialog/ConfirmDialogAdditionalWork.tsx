import { useEffect, useState } from "react";
import { LuTriangleAlert } from "react-icons/lu";

export interface ModalConfirmAdditionalWorkProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => Promise<void> | void;
  isDanger?: boolean;
  lockText?: string;
}

export interface ConfirmDialogAdditionalWorkProps {
  // Removido o showModal redundante
  modalConfirm: ModalConfirmAdditionalWorkProps;
  setModalConfirm: (value: ModalConfirmAdditionalWorkProps) => void;
}

export function ConfirmDialogAdditionalWork({
  setModalConfirm,
  modalConfirm,
}: ConfirmDialogAdditionalWorkProps) {
  const [userInput, setUserInput] = useState("");

  // Reseta o campo de texto sempre que o modal fechar
  useEffect(() => {
    if (!modalConfirm.isOpen) {
      setUserInput("");
    }
  }, [modalConfirm.isOpen]);

  // Função única para fechar o modal alterando o estado no componente Pai
  const handleClose = () => {
    setModalConfirm({ ...modalConfirm, isOpen: false });
  };

  const isLocked = modalConfirm.lockText
    ? userInput.toUpperCase() !== modalConfirm.lockText.toUpperCase()
    : false;

  const handleConfirm = () => {
    if (!isLocked) {
      modalConfirm.onConfirm();
      handleClose(); // Fecha o modal após a execução da função
    }
  };

  // Se isOpen for false, não renderiza absolutamente nada
  if (!modalConfirm.isOpen) return null;

  return (
    <div className="fixed inset-0 z-1000 flex items-center justify-center p-4 animate-in fade-in duration-200">
      {/* Backdrop (Fundo escuro) */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Container do Modal */}
      <div className="bg-white rounded-4xl shadow-2xl w-full max-w-sm relative z-10 overflow-hidden border border-slate-100 animate-in zoom-in-95 duration-200">
        <div className="p-8 text-center">
          <div
            className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-6 ${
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

          <p className="text-sm font-bold text-slate-500 leading-relaxed mb-6">
            {modalConfirm.message}
          </p>

          {/* TRAVA DE LUCIDEZ */}
          {modalConfirm.lockText && (
            <div className="mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">
                Digite{" "}
                <span className="text-slate-900 select-all font-black">
                  {modalConfirm.lockText}
                </span>{" "}
                para confirmar
              </label>
              <input
                type="text"
                autoFocus
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onPaste={(e) => e.preventDefault()}
                placeholder="..."
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-center text-sm font-black uppercase tracking-widest text-slate-800 focus:outline-none focus:border-slate-900 transition-all shadow-sm"
              />
            </div>
          )}
        </div>

        {/* Botões de Ação */}
        <div className="flex border-t border-slate-50">
          {modalConfirm.isDanger ? (
            <>
              <button
                disabled={isLocked}
                onClick={handleConfirm}
                className={`flex-1 px-6 py-4 text-[10px] font-black uppercase tracking-widest transition-all ${
                  isLocked
                    ? "bg-slate-50 text-slate-300 cursor-not-allowed"
                    : "text-red-500 hover:bg-red-50"
                }`}
              >
                {isLocked ? "Bloqueado" : "Confirmar"}
              </button>
              <div className="w-px bg-slate-50" />
              <button
                onClick={handleClose}
                className="flex-1 px-6 py-4 text-[10px] font-black uppercase tracking-widest bg-slate-900 text-white hover:bg-slate-800 transition-colors"
              >
                Cancelar
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleClose}
                className="flex-1 px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50 border-r border-slate-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                disabled={isLocked}
                onClick={handleConfirm}
                className={`flex-1 px-6 py-4 text-[10px] font-black uppercase tracking-widest transition-all ${
                  isLocked
                    ? "bg-slate-50 text-slate-300 cursor-not-allowed"
                    : "bg-slate-900 text-white hover:bg-slate-800"
                }`}
              >
                {isLocked ? "Bloqueado" : "Confirmar"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
