import { type Dispatch, type SetStateAction } from "react";
import { LuPlus, LuSearch, LuX } from "react-icons/lu";

interface VehicleSelectorProps {
  selectedPlacas: string[];
  isCollapsed: boolean;
  searchPlacaFilter: string;
  filteredPlacasToSelect: string[];
  user: {
    placas?: string[];
  } | null;
  setSelectedPlacas: Dispatch<SetStateAction<string[]>>;
  setSearchPlacaFilter: Dispatch<SetStateAction<string>>;
  isFocused: boolean;
  setIsFocused: Dispatch<SetStateAction<boolean>>;
  allowManualEntry?: boolean;
}

export function VehicleSelector({
  isCollapsed,
  selectedPlacas,
  setSelectedPlacas,
  searchPlacaFilter,
  setSearchPlacaFilter,
  filteredPlacasToSelect,
  user,
  isFocused,
  setIsFocused,
  allowManualEntry = false,
}: VehicleSelectorProps) {
  const todasAsPlacas = user?.placas || [];

  // Normalização da busca para comparação
  const searchUpper = searchPlacaFilter.toUpperCase().trim();

  // Critério: Mínimo 7 caracteres e não existir na lista do usuário NEM nos selecionados
  const isNewPlaca =
    allowManualEntry &&
    searchUpper.length >= 7 &&
    !todasAsPlacas.includes(searchUpper) &&
    !selectedPlacas.includes(searchUpper);

  const handleAddNewPlaca = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (searchUpper && !selectedPlacas.includes(searchUpper)) {
      setSelectedPlacas((prev) => [...prev, searchUpper]);
      setSearchPlacaFilter(""); // Limpa o campo após adicionar
      // Opcional: setIsFocused(false); // Descomente se quiser fechar o painel ao adicionar
    }
  };

  return (
    <div className="lg:col-span-7 space-y-1 mt-1.25 tour-seletor-veiculos">
      <div className="flex justify-between items-center px-1">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
          Veículos Selecionados{" "}
          {selectedPlacas.length > 0 && `(${selectedPlacas.length})`}
        </span>
        <button
          type="button"
          onClick={() =>
            setSelectedPlacas(
              selectedPlacas.length === todasAsPlacas.length
                ? []
                : [...todasAsPlacas],
            )
          }
          className="text-[10px] font-bold text-green-600 uppercase hover:underline"
        >
          {selectedPlacas.length === todasAsPlacas.length
            ? "Limpar Todos"
            : "Selecionar Todos"}
        </button>
      </div>

      <div className="relative">
        <div
          onClick={() => setIsFocused(!isFocused)}
          className={`flex items-center justify-between px-3 h-10.5 bg-slate-50 border rounded-xl cursor-pointer transition-all ${
            isFocused
              ? "border-green-500 bg-white ring-4 ring-green-50"
              : "border-slate-200 hover:border-slate-300"
          }`}
        >
          <div className="flex items-center gap-2 overflow-hidden w-full">
            <LuSearch
              size={14}
              className={
                selectedPlacas.length > 0 ? "text-green-500" : "text-slate-400"
              }
            />
            <div className="flex flex-1 items-center overflow-hidden">
              {selectedPlacas.length === 0 ? (
                <span className="text-xs font-bold text-slate-300">
                  Selecione os veículos...
                </span>
              ) : (
                <div className="flex items-center gap-1 overflow-hidden h-5">
                  {selectedPlacas
                    .slice(0, isCollapsed ? 10 : 6)
                    .map((p, idx) => (
                      <span
                        key={p}
                        className="text-[11px] font-black text-slate-700 leading-none shrink-0"
                      >
                        {p}
                        {idx <
                        Math.min(selectedPlacas.length, isCollapsed ? 10 : 6) -
                          1
                          ? ","
                          : ""}
                      </span>
                    ))}
                  {selectedPlacas.length > (isCollapsed ? 10 : 6) && (
                    <span className="text-[9px] bg-slate-900 text-white px-1.5 py-0.5 rounded font-black shrink-0">
                      +{selectedPlacas.length - (isCollapsed ? 10 : 6)}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1 text-slate-400 shrink-0 ml-2 border-l pl-2 border-slate-200">
            <LuX
              size={14}
              className="hover:text-red-500 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedPlacas([]);
              }}
            />
          </div>
        </div>

        {isFocused && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => {
                setIsFocused(false);
                setSearchPlacaFilter("");
              }}
            />
            <div
              className="absolute top-full left-0 w-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 p-3 animate-in fade-in zoom-in-95 duration-200 origin-top"
              onClick={(e) => e.stopPropagation()} // Impede que cliques dentro do painel fechem ele
            >
              <div className="relative mb-3">
                <LuSearch
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={12}
                />
                <input
                  autoFocus
                  type="text"
                  placeholder="Pesquisar ou digitar nova placa..."
                  className="w-full pl-8 pr-8 py-2 bg-slate-50 border border-slate-100 rounded-lg text-xs font-bold outline-none focus:bg-white focus:ring-2 focus:ring-green-500/10 transition-all"
                  value={searchPlacaFilter}
                  onChange={(e) => setSearchPlacaFilter(e.target.value)}
                />
              </div>

              {/* ÁREA DE INCLUSÃO MANUAL */}
              {isNewPlaca && (
                <button
                  type="button"
                  onClick={handleAddNewPlaca}
                  className="w-full mb-3 flex items-center justify-center gap-2 py-2.5 bg-green-600 text-white rounded-xl text-[10px] font-black uppercase shadow-lg shadow-green-200 hover:bg-green-700 active:scale-95 transition-all"
                >
                  <LuPlus size={14} />
                  Incluir veículo: {searchUpper}
                </button>
              )}

              <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-1.5 max-h-52 overflow-y-auto pr-1 scrollbar-thin">
                {filteredPlacasToSelect.map((p) => {
                  const isSelected = selectedPlacas.includes(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() =>
                        setSelectedPlacas((old) =>
                          isSelected ? old.filter((x) => x !== p) : [...old, p],
                        )
                      }
                      className={`flex flex-col items-center justify-center py-2 rounded-lg text-[10px] font-black transition-all border ${
                        isSelected
                          ? "bg-slate-900 border-slate-900 text-white shadow-md scale-95"
                          : "bg-white border-slate-100 text-slate-500 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {p}
                      {isSelected && (
                        <div className="w-1 h-1 bg-green-400 rounded-full mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
