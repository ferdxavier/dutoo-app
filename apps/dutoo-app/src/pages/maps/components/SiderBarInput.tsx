import { LuChevronLeft, LuCopy, LuLoader, LuMap } from "react-icons/lu";
import { IA_OPTIONS, VELOCIDADE } from "../RotaAntt";

interface SiderBarInputProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (value: boolean) => void;
  setTipoViagem: (value: "ida" | "ida-volta") => void;
  tipoViagem: "ida" | "ida-volta";
  setRetornoDireto: (value: boolean) => void;
  retornoDireto: boolean;
  setDataPartida: (value: string) => void;
  dataPartida: string;
  setVeiculo: (value: "onibus" | "passeio") => void;
  veiculo: "onibus" | "passeio";
  setInputCidades: (value: string) => void;
  inputCidades: string;
  processarItinerario: () => void;
  loading: boolean;
  handleCopyPrompt: () => void;
  handleOpenAI: (value: string) => void;
  veiculoAtivo: number | "TODOS";
  mudarVisaoVeiculo: (v: number | "TODOS") => void;
  waypoints: any[];
}

export function SiderBarInput({
  isSidebarOpen,
  setIsSidebarOpen,
  setTipoViagem,
  tipoViagem,
  setRetornoDireto,
  retornoDireto,
  setDataPartida,
  dataPartida,
  setVeiculo,
  veiculo,
  setInputCidades,
  inputCidades,
  processarItinerario,
  loading,
  handleCopyPrompt,
  handleOpenAI,
}: SiderBarInputProps) {
  return (
    <aside
      className={`${isSidebarOpen ? "w-80 border-r border-slate-800" : "w-0"} transition-all duration-300 bg-slate-900/90 min-h-110 rounded-md flex flex-col z-149 relative overflow-hidden`}
    >
      <div className="flex items-center justify-end px-5 py-3">
        <button
          onClick={() => setIsSidebarOpen(false)}
          className="text-slate-500 hover:text-white"
        >
          <LuChevronLeft size={22} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 px-4 pb-4">
        <div className="bg-slate-800/20 space-y-3">
          <div className="flex bg-slate-600/50 rounded-xl gap-1.5 p-0.5">
            <button
              onClick={() => setTipoViagem("ida-volta")}
              className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all ${tipoViagem === "ida-volta" ? "bg-blue-600 text-white" : "text-slate-500 hover:bg-slate-700"}`}
            >
              Ida e Volta
            </button>
            <button
              onClick={() => setTipoViagem("ida")}
              className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all ${tipoViagem === "ida" ? "bg-blue-600 text-white" : "text-slate-500 hover:bg-slate-700"}`}
            >
              Somente Ida
            </button>
          </div>

          <div className="flex items-center gap-3 px-4 py-2 bg-blue-500/5 rounded-xl border border-blue-500/20 animate-in fade-in zoom-in-95 mt-5">
            <input
              disabled={tipoViagem !== "ida-volta"}
              type="checkbox"
              id="retornoDireto"
              checked={retornoDireto}
              onChange={(e) => setRetornoDireto(e.target.checked)}
              className="w-3.5 h-3.5 accent-blue-500 cursor-pointer"
            />
            <label
              htmlFor="retornoDireto"
              className={`text-[10px] font-black mt-0.5 uppercase ${tipoViagem === "ida-volta" ? "text-blue-400" : "text-slate-500"}  cursor-pointer select-none`}
            >
              Retorno direto
            </label>
          </div>

          <div className="flex flex-col gap-1 w-full">
            <div className={`w-full grid-cols-2`}>
              <div className="flex flex-col gap-1 w-full">
                <label className="text-[9px] font-black uppercase text-blue-500 ml-1">
                  Saída da origem
                </label>
                <input
                  type="datetime-local"
                  value={dataPartida}
                  onChange={(e) => setDataPartida(e.target.value)}
                  className="w-full bg-slate-100 rounded-lg py-1.5 px-1.5 text-xs text-slate-900 font-bold outline-none border border-transparent shadow-sm"
                />
              </div>
            </div>

            <div className="flex bg-slate-600/50 rounded-xl gap-1.5 p-0.5 mt-5">
              <button
                onClick={() => setVeiculo("onibus")}
                className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                  veiculo === "onibus"
                    ? "bg-blue-600 text-white"
                    : "text-slate-500 hover:bg-slate-700"
                }`}
              >
                ÔNIBUS ({VELOCIDADE.onibus} km/h)
              </button>
              <button
                onClick={() => setVeiculo("passeio")}
                className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                  veiculo === "passeio"
                    ? "bg-blue-600 text-white"
                    : "text-slate-500 hover:bg-slate-700"
                }`}
              >
                CARRO ({VELOCIDADE.passeio} km/h)
              </button>
            </div>
          </div>

          <div className="relative group/textarea w-full">
            <div className="relative md:absolute top-0 md:top-1 right-0 md:right-4 flex items-center gap-2 md:gap-1 z-10 bg-slate-200/50 md:bg-transparent p-2 md:p-0 rounded-t-xl md:rounded-none opacity-100 md:opacity-30 md:group-hover/textarea:opacity-100 transition-all duration-500">
              <button
                onClick={handleCopyPrompt}
                title="Copiar Prompt"
                className="p-2 md:p-1 bg-white md:bg-transparent hover:bg-purple-600 hover:text-white text-slate-700 rounded-md shadow-sm md:shadow-none transition-colors"
              >
                <LuCopy size={18} className="md:w-3 md:h-3" />
              </button>
              <div className="hidden md:block w-px h-3 bg-slate-400" />
              <div className="flex gap-2 md:gap-1">
                {IA_OPTIONS.map((item, i) => (
                  <button
                    key={i}
                    onClick={() => handleOpenAI(item.url)}
                    className="p-2 md:p-1 bg-white md:bg-transparent hover:bg-blue-600 hover:text-white text-slate-700 rounded-md shadow-sm md:shadow-none transition-colors"
                  >
                    <item.icon size={18} className="md:w-3 md:h-3" />
                  </button>
                ))}
              </div>
            </div>

            <textarea
              className="w-full min-h-32 bg-slate-100 border-none rounded-b-xl md:rounded-xl px-3 py-4 text-[11px] font-bold text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 transition-all shadow-inner"
              style={{ resize: "none" }}
              placeholder={`cidade;uf;numero_passageiros`}
              value={inputCidades}
              onChange={(e) => setInputCidades(e.target.value)}
            />
          </div>

          <button
            onClick={processarItinerario}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 py-3 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg"
          >
            {loading ? <LuLoader className="animate-spin" /> : <LuMap />} Gerar
            Mapa
          </button>
        </div>
      </div>
    </aside>
  );
}
