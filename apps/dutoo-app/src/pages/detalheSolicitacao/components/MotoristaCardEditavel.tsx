import type { Motorista, MotoristaUpdateViagem } from "@dutoo/core";
import React, { useEffect, useRef, useState } from "react";
import {
  LuLoader,
  LuPencil,
  LuPlus,
  LuSave,
  LuTrash,
  LuUser,
  LuX,
} from "react-icons/lu";

interface Props {
  index: number;
  motoristaAtual?: Motorista;
  placa: string;
  numSolicitacao: string;
  editable: boolean;
  jaEscalados: string[];
  disponiveisGlobal: Motorista[];
  isLoadingGlobal: boolean;
  isActionLoading: boolean; // ESSA PROP É A CHAVE
  isAddNewDriver: boolean;
  onSolicitarBusca: () => void;
  onSave: (m: MotoristaUpdateViagem) => Promise<void>;
  onDelete?: (index: number) => Promise<void>;
}

export const MotoristaCardEditavel: React.FC<Props> = ({
  index,
  motoristaAtual,
  jaEscalados,
  disponiveisGlobal,
  isLoadingGlobal,
  isActionLoading,
  editable,
  onSolicitarBusca,
  onSave,
  onDelete,
  isAddNewDriver = false,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [filtro, setFiltro] = useState("");
  const [showList, setShowList] = useState(false);
  const [selecionado, setSelecionado] = useState<Motorista | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const isVazio =
    !motoristaAtual || !motoristaAtual.nome || motoristaAtual.nome === "---";

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setShowList(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSalvarLocal = async () => {
    if (!selecionado || isLoadingGlobal) return;

    const dados = {
      index,
      nome: selecionado.nome,
      id: selecionado.id,
      cpf: selecionado.cpf,
    };

    // 1. Primeiro fechamos a edição para o card renderizar o estado padrão
    setIsEditing(false);
    setShowList(false);

    // 2. Disparamos o save. O Pai vai setar o isActionLoading imediatamente
    await onSave(dados);

    // 3. Limpamos o filtro apenas após o retorno
    setFiltro("");
    setSelecionado(null);
  };

  return (
    <div
      ref={containerRef}
      className={`relative flex items-center h-8 gap-2 px-2 py-1 rounded-md border transition-all ${
        isActionLoading
          ? "bg-emerald-50 border-emerald-500 shadow-sm"
          : isEditing
            ? "bg-white border-emerald-400 shadow-md ring-1 ring-emerald-50"
            : isVazio
              ? "bg-slate-50 border-dashed border-slate-200 hover:border-emerald-400 group"
              : "bg-white border-slate-100 shadow-sm"
      }`}
    >
      {isActionLoading || isAddNewDriver ? (
        <div className="flex items-center gap-2 w-full">
          <LuLoader
            size={12}
            className="animate-spin text-emerald-500 shrink-0"
          />
          <span className="text-[10px] font-black text-emerald-500 uppercase italic">
            Processando...
          </span>
        </div>
      ) : !isEditing ? (
        <>
          {isVazio ? (
            <button
              type="button"
              onClick={() => {
                onSolicitarBusca();
                setIsEditing(true);
                setShowList(true);
              }}
              disabled={isLoadingGlobal}
              className="flex items-center gap-2 w-full text-left disabled:opacity-50"
            >
              <LuPlus
                size={13}
                className="text-slate-400 group-hover:text-emerald-500"
              />
              <span className="text-[10px] font-black text-slate-400 uppercase italic group-hover:text-emerald-500">
                Adicionar Condutor
              </span>
            </button>
          ) : (
            <>
              <LuUser size={11} className="text-slate-400 shrink-0" />
              <span className="text-[10px] font-black text-slate-700 truncate uppercase flex-1">
                {motoristaAtual?.nome.split("(")[0]}
              </span>
              <div className="flex gap-2 items-center">
                {onDelete && editable && jaEscalados.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDelete(index)}
                    disabled={isLoadingGlobal}
                    className="text-slate-400 hover:text-red-500"
                  >
                    <LuTrash size={12} />
                  </button>
                )}
                {editable && (
                  <button
                    type="button"
                    onClick={() => {
                      onSolicitarBusca();
                      setIsEditing(true);
                      setShowList(true);
                    }}
                    disabled={isLoadingGlobal}
                    className="text-slate-400 hover:text-emerald-500"
                  >
                    <LuPencil size={12} />
                  </button>
                )}
              </div>
            </>
          )}
        </>
      ) : (
        <div className="flex items-center gap-1 w-full">
          <input
            autoFocus
            className="w-full text-[10px] font-black uppercase bg-transparent outline-none text-slate-600"
            placeholder="Nome ou CPF..."
            value={selecionado ? selecionado.nome : filtro}
            onChange={(e) => {
              setFiltro(e.target.value);
              setSelecionado(null);
              setShowList(true);
            }}
          />
          <div className="flex items-center gap-1 border-l border-slate-100 pl-1">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="p-1 text-slate-400"
            >
              <LuX size={14} />
            </button>
            <button
              type="button"
              disabled={!selecionado || isLoadingGlobal}
              onClick={handleSalvarLocal}
              className={selecionado ? "text-emerald-500" : "text-slate-200"}
            >
              <LuSave size={14} />
            </button>
          </div>
          {showList && (
            <ul className="absolute top-8 left-0 z-110 w-full bg-white border border-slate-200 rounded-lg shadow-2xl py-1 max-h-40 overflow-y-auto">
              {disponiveisGlobal
                .filter(
                  (m) =>
                    (m.nome.toLowerCase().includes(filtro.toLowerCase()) ||
                      m.cpf?.includes(filtro)) &&
                    (!jaEscalados.includes(m.id) ||
                      m.id === motoristaAtual?.id),
                )
                .map((m) => (
                  <li
                    key={m.id}
                    onClick={() => {
                      setSelecionado(m);
                      setShowList(false);
                    }}
                    className="px-3 py-1.5 hover:bg-emerald-50 cursor-pointer text-[9px] font-black text-slate-700 uppercase border-b border-slate-50 last:border-0"
                  >
                    {m.nome}
                  </li>
                ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
