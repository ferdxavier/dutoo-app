import type { Dispatch, SetStateAction } from "react";
import { LuDatabase, LuRefreshCw } from "react-icons/lu";
import { VehicleSelector } from "./VehicleSelector";
type SituacaoType = "pendente" | "emitida" | "todas";

interface HeaderSolicitacaoProps {
  isStreaming: boolean;
  isCollapsed: boolean;
  streamSize: number;
  selectedPlacas: string[];
  searchPlacaFilter: string;
  filteredPlacasToSelect: string[];
  user: {
    placas?: string[];
  } | null;
  setSelectedPlacas: Dispatch<SetStateAction<string[]>>;
  setSearchPlacaFilter: Dispatch<SetStateAction<string>>;
  isFocused: boolean;
  setIsFocused: Dispatch<SetStateAction<boolean>>;
  lastUpdate: string | null;
  situacao: SituacaoType;
  setSituacao: Dispatch<SetStateAction<SituacaoType>>;
  setStreamSize: (value: number) => void;
  handleConsultar: () => Promise<void | string>;
}

export function HeaderSolicitacao({
  user,
  isCollapsed,
  selectedPlacas,
  setSelectedPlacas,
  searchPlacaFilter,
  setSearchPlacaFilter,
  filteredPlacasToSelect,
  isFocused,
  setIsFocused,
  lastUpdate,
  isStreaming,
  streamSize,
  situacao,
  setSituacao,
  setStreamSize,
  handleConsultar,
}: HeaderSolicitacaoProps) {
  return (
    <>
      <section className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm tour-consulta-antt">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4 ">
            <div className="rounded-2xl shadow-lg">
              <LuDatabase className="text-gray-400" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-800 uppercase italic tracking-tighter">
                Consulta ANTT
              </h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none">
                {lastUpdate
                  ? `Última sinc: ${lastUpdate}`
                  : "Aguardando comando"}
              </p>
            </div>
          </div>

          <div className="flex items-center min-w-84 ">
            <div className="flex w-full gap-2">
              <button
                onClick={handleConsultar}
                disabled={isStreaming}
                className="flex-1 flex items-center justify-center gap-1 bg-green-600 hover:bg-green-700 disabled:bg-slate-100 disabled:text-slate-400 text-white lg:px-4 py-3 rounded-xl font-black text-[10px] uppercase transition-all shadow-lg shadow-green-200"
              >
                <LuRefreshCw
                  size={16}
                  className={`${isStreaming ? "animate-spin" : ""}`}
                />
                {isStreaming ? "Sincronizando..." : "Consultar"}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-dashed border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-3 animate-in slide-in-from-top-2">
          {/* SELETOR DE VEÍCULOS */}

          <VehicleSelector
            user={user}
            isCollapsed={isCollapsed}
            selectedPlacas={selectedPlacas}
            setSelectedPlacas={setSelectedPlacas}
            searchPlacaFilter={searchPlacaFilter}
            setSearchPlacaFilter={setSearchPlacaFilter}
            filteredPlacasToSelect={filteredPlacasToSelect}
            isFocused={isFocused}
            setIsFocused={setIsFocused}
          />
          {/* CONTAINER PARA SITUAÇÃO E REGISTROS LADO A LADO NO MOBILE */}
          <div className="lg:col-span-5 grid grid-cols-2 lg:grid-cols-2 gap-3">
            {/* SITUAÇÃO */}
            <div className="space-y-1 tour-filtro-situacao">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                Situação
              </label>
              <select
                value={situacao}
                onChange={(e) => setSituacao(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-10.5 text-xs font-bold outline-none focus:ring-2 focus:ring-green-500/10 transition-all"
              >
                <option value="pendente">Pendentes</option>
                <option value="emitida">Emitidas</option>
                <option value="todas">Todas</option>
              </select>
            </div>

            {/* REGISTROS POR PLACA */}
            <div className="space-y-1 tour-registros-por-consulta">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                Registros
              </label>
              <input
                type="number"
                value={streamSize}
                onChange={(e) => setStreamSize(Number(e.target.value))}
                onFocus={(e) => e.target.select()}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl tour-registros-por-consulta px-3 h-10.5 text-xs font-bold outline-none focus:ring-2 focus:ring-green-500/10 transition-all"
                min="1"
                max="10"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
