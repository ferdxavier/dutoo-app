import type { Motorista, MotoristaUpdateViagem } from "@dutoo/core";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { LuPencil, LuSave, LuSearch, LuUser, LuX } from "react-icons/lu";

interface MotoristaSelectorProps {
  label: string;
  motoristaAtual?: MotoristaUpdateViagem;
  disponiveis: Motorista[]; // Array de { id, nome, cpf, ativo }
  jaEscalados: string[]; // IDs dos motoristas que já estão em uso (moto1, moto2...)
  onSave: (motorista: MotoristaUpdateViagem) => Promise<void> | void;
}

export const MotoristaSelector: React.FC<MotoristaSelectorProps> = ({
  label,
  motoristaAtual,
  disponiveis,
  jaEscalados,
  onSave,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [filtro, setFiltro] = useState("");
  const [showList, setShowList] = useState(false);
  const [selecionado, setSelecionado] = useState<Motorista | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Filtra motoristas:
  // 1. Pelo que o usuário digita (NOME ou CPF)
  // 2. Remove quem já está escalado em outros campos (exceto o próprio atual se quiser trocar)
  const motoristasFiltrados = useMemo(() => {
    return disponiveis.filter((m) => {
      const jaEstaEmUso = jaEscalados.includes(m.id);
      const bateFiltro =
        m.nome.toLowerCase().includes(filtro.toLowerCase()) ||
        m.cpf?.replace(/\D/g, "").includes(filtro.replace(/\D/g, ""));

      return bateFiltro && !jaEstaEmUso;
    });
  }, [filtro, disponiveis, jaEscalados]);

  // Fecha a lista se clicar fora
  useEffect(() => {
    const handleClickFora = (e: MouseEvent) => {
      if (listRef.current && !listRef.current.contains(e.target as Node)) {
        setShowList(false);
      }
    };
    document.addEventListener("mousedown", handleClickFora);
    return () => document.removeEventListener("mousedown", handleClickFora);
  }, []);

  const handleConfirmarSalvamento = async () => {
    if (selecionado) {
      await onSave({
        index: motoristaAtual?.index || 1,
        nome: selecionado.nome,
        id: selecionado.id, // Na sua API o id é o codigoId
        cpf: selecionado.cpf,
      });
      setIsEditing(false);
      setFiltro("");
      setSelecionado(null);
    }
  };

  // ESTADO DE LEITURA (Não Editável)
  if (!isEditing) {
    return (
      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-50 group transition-all">
        <div className="flex justify-between items-start">
          <p className="text-[9px] font-black text-slate-400 uppercase italic mb-1">
            {label}
          </p>
          <button
            onClick={() => setIsEditing(true)}
            className="text-slate-400 hover:text-emerald-600 transition-colors"
          >
            <LuPencil size={12} />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black text-slate-600 bg-white px-1.5 py-0.5 rounded border border-slate-100 flex items-center gap-1.5 shadow-sm">
            <LuUser className="text-slate-400" size={10} />
            {motoristaAtual?.nome.split("(")[0] || "NÃO INFORMADO"}
          </span>
        </div>
      </div>
    );
  }

  // ESTADO DE EDIÇÃO (Input de Busca)
  return (
    <div
      className="bg-white p-3 rounded-xl border-2 border-emerald-500/20 shadow-lg transition-all"
      ref={listRef}
    >
      <div className="flex justify-between items-center mb-2">
        <p className="text-[9px] font-black text-emerald-600 uppercase italic">
          BUSCAR NOVO {label}
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setIsEditing(false);
              setFiltro("");
              setSelecionado(null);
            }}
            className="text-slate-400 hover:text-red-500"
          >
            <LuX size={14} />
          </button>
          <button
            disabled={!selecionado}
            onClick={handleConfirmarSalvamento}
            className={`${selecionado ? "text-emerald-600" : "text-slate-300"} transition-colors`}
          >
            <LuSave size={14} />
          </button>
        </div>
      </div>

      <div className="relative">
        <div className="relative flex items-center">
          <input
            autoFocus
            type="text"
            placeholder="NOME OU CPF..."
            value={selecionado ? selecionado.nome : filtro}
            onChange={(e) => {
              setFiltro(e.target.value);
              setSelecionado(null);
              setShowList(true);
            }}
            className="w-full p-2 pr-8 border rounded-lg font-bold text-[10px] uppercase outline-none focus:ring-2 focus:ring-emerald-500/20 bg-slate-50 min-h-8 antialiased"
          />
          <div className="absolute right-2 text-slate-400">
            <LuSearch size={12} />
          </div>
        </div>

        {/* LISTA SUSPENSA */}
        {showList && filtro && motoristasFiltrados.length > 0 && (
          <ul className="absolute z-50 w-full mt-1 max-h-48 overflow-y-auto bg-white border border-slate-200 rounded-lg shadow-2xl py-1">
            {motoristasFiltrados.map((m) => (
              <li
                key={m.id}
                onClick={() => {
                  setSelecionado(m);
                  setShowList(false);
                }}
                className="px-3 py-2 border-b border-slate-50 last:border-0 hover:bg-emerald-50 cursor-pointer transition-colors"
              >
                <p className="text-[10px] font-black uppercase text-slate-700">
                  {m.nome}
                </p>
                <p className="text-[9px] text-slate-500 font-mono">
                  CPF: {m.cpf}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
