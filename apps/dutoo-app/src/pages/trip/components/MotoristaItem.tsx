import type { Motorista } from "@dutoo/core";
import { useState } from "react";
import { LuSearch, LuX } from "react-icons/lu";

export function MotoristaItem({
  num,
  value,
  onSelect,
  onClear,
}: {
  num: number;
  value: string;
  onSelect: (nome: string) => void;
  onClear: () => void;
}) {
  const motoristasDB: Motorista[] = [];

  const [filtro, setFiltro] = useState("");
  const [showList, setShowList] = useState(false);

  // Função para remover acentos e normalizar
  const normalizeText = (text: string) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();

  // FILTRAGEM INTELIGENTE
  const motoristasFiltrados = motoristasDB.filter((m) => {
    // Se não houver filtro digitado, não mostramos nada (ou mostramos tudo se preferir)
    if (!filtro) return false;

    const termoBusca = normalizeText(filtro);
    const nomeMotorista = normalizeText(m.nome);
    const cpfMotorista = m.cpf?.replace(/\D/g, "") || "N/A"; // "123.456..." -> "123456"
    const cpfBusca = termoBusca.replace(/\D/g, ""); // Remove caracteres do que foi digitado

    const matchNome = nomeMotorista.includes(termoBusca);
    const matchCpf = cpfBusca !== "" && cpfMotorista.includes(cpfBusca);

    return matchNome || matchCpf;
  });

  return (
    <div className="relative space-y-1">
      <div className="relative flex items-center">
        <input
          type="text"
          placeholder={`${num}º MOTORISTA (NOME OU CPF)`}
          // Se tiver um valor selecionado (value), mostra ele. Senão, mostra o que está sendo digitado (filtro).
          value={value || filtro}
          onFocus={(e) => {
            e.currentTarget.select();
            setShowList(true);
          }}
          onChange={(e) => {
            const val = e.target.value;
            setFiltro(val);
            if (value) onClear(); // Se já tinha um nome e ele digitou, limpa a seleção anterior
            setShowList(true);
          }}
          className="w-full p-2 pr-12 border rounded-lg font-bold text-xs uppercase outline-none focus:ring-2 focus:ring-emerald-500/20 bg-white min-h-9.5 antialiased"
        />
        <div className="absolute right-2 flex items-center justify-end gap-1 w-10">
          {(filtro || value) && (
            <button
              type="button"
              onClick={() => {
                setFiltro("");
                onClear();
                setShowList(false);
              }}
              className="p-1 text-gray-400 hover:text-red-500 transition-colors"
            >
              <LuX size={14} />
            </button>
          )}
          <div className="w-4 flex justify-center">
            <LuSearch className="text-gray-400" size={14} />
          </div>
        </div>
      </div>

      {/* LISTA SÓ APARECE SE O USUÁRIO ESTIVER DIGITANDO (filtro) E HOUVER RESULTADOS */}
      {showList && filtro && motoristasFiltrados.length > 0 && (
        <ul className="absolute z-60 w-full mt-1 max-h-40 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-xl py-1">
          {motoristasFiltrados.map((m) => (
            <li
              key={m.id}
              onClick={() => {
                onSelect(m.nome);
                setFiltro(""); // Limpa o filtro local após selecionar
                setShowList(false);
              }}
              className="px-3 py-2 border-b border-gray-50 last:border-0 hover:bg-emerald-50 cursor-pointer transition-colors"
            >
              <p className="text-[10px] font-black uppercase text-gray-700">
                {m.nome}
              </p>
              <p className="text-[9px] text-gray-500 font-mono">CPF: {m.cpf}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
