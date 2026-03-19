import React, { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { LuLoader, LuPencil, LuSave, LuX } from "react-icons/lu";

interface Props {
  quantidade: number | string;
  editable: boolean;
  onSave: (novaQtd: number) => Promise<void>;
  isLoadingGlobal?: boolean;
}

export const QtdPessoasViagemEditavel: React.FC<Props> = ({
  quantidade,
  onSave,
  editable,
  isLoadingGlobal,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [tempValue, setTempValue] = useState<string>("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleHabilitarEdicao = () => {
    if (isLoadingGlobal) return;
    setTempValue(String(quantidade));
    setIsEditing(editable && true);
  };

  const handleSalvar = async () => {
    const num = parseInt(tempValue);

    // Validações básicas
    if (isNaN(num) || num <= 0) return toast.error("Mínimo 1");
    if (num > 100) return toast.error("Máximo 100");

    // Lógica de simulação se o valor for igual ao original
    if (num === Number(quantidade)) {
      setIsActionLoading(true);
      setTimeout(() => {
        setIsActionLoading(false);
        setIsEditing(false);
      }, 500); // Feedback visual rápido
      return;
    }

    setIsActionLoading(true);
    try {
      await onSave(num);
      setIsEditing(false);
    } catch (error) {
      // Erro tratado no componente pai
    } finally {
      setIsActionLoading(false);
    }
  };

  return (
    <div className="flex items-start h-10 overflow-hidden">
      {/* Coluna de Dados - Travada para evitar movimento Y e X */}
      <div className="flex flex-col w-23 shrink-0">
        {!isEditing ? (
          <div className={`flex flex-col group`}>
            <p className="text-[11px] font-black text-slate-700 h-5 flex items-center leading-none">
              {quantidade}
            </p>
            <p className="text-[11px] font-bold text-slate-500 h-5 flex items-center leading-none">
              Passageiros
            </p>
          </div>
        ) : (
          <div className="flex flex-col animate-in fade-in duration-150">
            <input
              ref={inputRef}
              type="number"
              className="text-[10px] font-bold text-slate-700 outline-none border border-slate-300 rounded-sm px-1 bg-white h-5 w-full m-0 p-0 leading-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              style={{ fontSize: "10px" }}
              value={tempValue}
              onChange={(e) => setTempValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSalvar();
                if (e.key === "Escape") setIsEditing(false);
              }}
            />
            <p className="text-[11px] font-bold text-slate-500 h-5 flex items-center leading-none">
              Passageiros
            </p>
          </div>
        )}
      </div>

      {/* Coluna de Ações - Lápis no topo, X e Salvar distribuídos */}
      <div className="flex flex-col items-center justify-start ml-2 w-6 h-10 shrink-0 border-l border-transparent">
        {!isEditing ? (
          <>
            {editable && (
              <button
                onClick={handleHabilitarEdicao}
                className="text-slate-500 hover:text-emerald-500 transition-colors h-5 flex items-center justify-center"
              >
                <LuPencil size={15} />
              </button>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-between h-10 border-l border-slate-100 pl-1 py-0.5">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(false);
              }}
              className="text-slate-500 hover:text-red-500 transition-colors"
              disabled={isActionLoading}
            >
              <LuX size={16} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleSalvar();
              }}
              disabled={isActionLoading}
              className="text-emerald-500 hover:text-emerald-600 transition-colors"
            >
              {isActionLoading ? (
                <LuLoader size={15} className="animate-spin" />
              ) : (
                <LuSave size={15} />
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
