import { LuSearch, LuX } from "react-icons/lu";
import { useState, useRef, useEffect } from "react";

interface VeiculoInputProps {
  value: string;
  labelInput?: string | null;
  onSelect: (placa: string) => void;
  onClear: () => void;
}

export function VeiculoInput({
  value,
  onSelect,
  onClear,
  labelInput = "VEÍCULO", // Valor padrão caso não venha no props
}: VeiculoInputProps) {
  const veiculosDB = [
    "SIK6B62",
    "TZA5F66",
    "QUL9255",
    "TXQ9G19",
    "QUL9250",
    "SJB5E77",
    "TZA3E25",
    "SIM3C54",
    "SIS4A91",
    "TXQ9G22",
    "SJB5E59",
    "TGL3E32",
    "SIT2H06",
    "TFZ5B62",
    "HKW5E50",
    "TDW1C59",
  ];

  const [filtro, setFiltro] = useState("");
  const [showList, setShowList] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fecha a lista ao clicar fora do componente
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setShowList(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const normalizePlaca = (text: string) =>
    text.replace(/[- ]/g, "").toUpperCase().trim();

  // Filtra apenas se houver algo digitado, senão mostra a base inteira
  const veiculosFiltrados = veiculosDB.filter((placa) => {
    const termo = normalizePlaca(filtro);
    if (!termo) return true;
    return normalizePlaca(placa).includes(termo);
  });

  return (
    <div className="flex flex-col gap-1 w-full relative" ref={containerRef}>
      {labelInput && (
        <label className="text-[10px] font-black text-gray-500 uppercase">
          {labelInput}
        </label>
      )}

      <div className="relative flex items-center">
        <input
          type="text"
          placeholder="SELECIONE OU DIGITE A PLACA..."
          // Prioriza o valor selecionado, se não houver, mostra o que está sendo digitado
          value={value || filtro}
          onFocus={() => setShowList(true)}
          onChange={(e) => {
            const val = e.target.value.toUpperCase();
            setFiltro(val);
            if (value) onClear(); // Se já tinha algo e digitou, reseta a seleção
            setShowList(true);
          }}
          className="w-full p-2 pr-12 border rounded-lg font-bold text-xs uppercase outline-none focus:ring-2 focus:ring-blue-500/20 bg-white min-h-9.5 antialiased"
        />

        <div className="absolute right-2 flex items-center gap-1">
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
          <LuSearch className="text-gray-400 ml-1" size={14} />
        </div>
      </div>

      {/* PAINEL DA BASE */}
      {showList && (
        <ul className="absolute z-100 w-full top-[calc(100%+1px)] max-h-48 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-2xl py-1 animate-in fade-in slide-in-from-top-1 duration-200">
          {veiculosFiltrados.length > 0 ? (
            veiculosFiltrados.map((placa) => (
              <li
                key={placa}
                onClick={() => {
                  onSelect(placa);
                  setFiltro("");
                  setShowList(false);
                }}
                className="px-3 py-2 border-b border-gray-50 last:border-0 hover:bg-blue-600 hover:text-white cursor-pointer group transition-colors"
              >
                <p className="text-xs font-black text-gray-700 group-hover:text-white uppercase tracking-wider">
                  {placa}
                </p>
              </li>
            ))
          ) : (
            <li className="px-3 py-4 text-center text-[10px] text-gray-400 uppercase font-bold">
              Nenhuma placa encontrada
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
