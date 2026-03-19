import { useEffect, useState } from "react";
import { LuCheck, LuClock, LuDownload, LuMap, LuMenu } from "react-icons/lu";
import { type MapaImagemConfig, type Waypoint } from "../RotaAntt";
import { CardRotas } from "./CardRotas";

interface MenuHamburguerProps {
  waypointsMatriz: Waypoint[][];
  onHoverVeiculo?: (rota: Waypoint[] | null) => void;
  veiculoAtivo: number | "TODOS";
  veiculo: "onibus" | "passeio";
  removerPonto: (value: string) => void;
  formatarTempo: (value: number) => string;
  handleCopyPrompt: () => void;
  handleOpenAI: (value: string) => void;
  setIsModalOpen: (value: boolean) => void;
  totalKm: number;
  gerarPDF: (vehicle: number) => void;
  baixarExtrategiaDeRotas: (config: MapaImagemConfig) => void;
  tipoViagem: "ida" | "ida-volta";
  ajustarHorarioPorCidade: (id: string, hora: string) => void;
  ajustarHorarioRetorno: (id: string, hora: string) => void;
  focarNoPonto?: (lat: number, lng: number) => void;
  focarNoPontoToZoom?: (lat: number, lng: number) => void;
  onHoverTrecho?: (
    inicio: [number, number] | null,
    fim: [number, number] | null,
  ) => void;
  mudarVisaoVeiculo: (v: number | "TODOS") => void;
}

export function MenuHamburguer({
  waypointsMatriz,
  veiculoAtivo,
  veiculo,
  removerPonto,
  formatarTempo,
  totalKm,
  gerarPDF,
  baixarExtrategiaDeRotas,
  ajustarHorarioPorCidade,
  ajustarHorarioRetorno,
  focarNoPonto,
  focarNoPontoToZoom,
  onHoverTrecho,
  tipoViagem,
}: MenuHamburguerProps) {
  const [isOpenMobile, setIsOpenMobile] = useState(false);
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);

  const [selectedWpId, setSelectedWpId] = useState<string>("");
  const [inputValue, setInputValue] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [inputRetorno, setInputRetorno] = useState("");

  const [mapaConfig, setMapaConfig] = useState<MapaImagemConfig>({
    veiculosSelecionados: [1],
    mostrarMapa: true,
    mostrarListaPassageiros: true,
    exibirCabecalho: true,
  });

  const waypointsFiltrados =
    veiculoAtivo === "TODOS"
      ? waypointsMatriz.flat()
      : waypointsMatriz[veiculoAtivo - 1] || [];

  const pontoDesembarque =
    waypointsFiltrados.length >= 2
      ? tipoViagem === "ida-volta"
        ? waypointsFiltrados[waypointsFiltrados.length - 2]
        : waypointsFiltrados[waypointsFiltrados.length - 1]
      : null;

  const formatarParaInputLiteral = (dataHora: string | undefined) => {
    if (!dataHora || dataHora.includes("Indisponível")) return "";
    try {
      const date = new Date(dataHora);
      const ano = date.getFullYear();
      const mes = String(date.getMonth() + 1).padStart(2, "0");
      const dia = String(date.getDate()).padStart(2, "0");
      const hora = String(date.getHours()).padStart(2, "0");
      const min = String(date.getMinutes()).padStart(2, "0");
      return `${ano}-${mes}-${dia}T${hora}:${min}`;
    } catch (e) {
      return "";
    }
  };

  useEffect(() => {
    if (waypointsFiltrados.length > 0 && !selectedWpId) {
      setSelectedWpId(waypointsFiltrados[0].id);
    }
  }, [waypointsFiltrados, selectedWpId]);

  useEffect(() => {
    if (!isEditing) {
      const currentWp = waypointsFiltrados.find((w) => w.id === selectedWpId);
      setInputValue(formatarParaInputLiteral(currentWp?.previsao));
    }
  }, [selectedWpId, waypointsFiltrados, isEditing]);

  useEffect(() => {
    if (pontoDesembarque?.previsaoRetorno) {
      setInputRetorno(
        formatarParaInputLiteral(pontoDesembarque.previsaoRetorno),
      );
    }
  }, [pontoDesembarque]);

  const currentWp = waypointsFiltrados.find((w) => w.id === selectedWpId);

  const mudouPontoFixo =
    inputValue !== formatarParaInputLiteral(currentWp?.previsao) &&
    inputValue !== "";

  const dataPrevisaoOriginal = pontoDesembarque?.previsaoRetorno
    ? new Date(pontoDesembarque.previsaoRetorno)
    : null;
  const dataNovaInput = inputRetorno ? new Date(inputRetorno) : null;

  const mudouVolta =
    inputRetorno !==
      formatarParaInputLiteral(pontoDesembarque?.previsaoRetorno) &&
    inputRetorno !== "" &&
    (dataPrevisaoOriginal && dataNovaInput
      ? dataNovaInput >= dataPrevisaoOriginal
      : true);

  const toggleSubmenu = (menu: string) => {
    setActiveSubmenu(activeSubmenu === menu ? null : menu);
  };

  // AJUSTE CIRÚRGICO: right de 70px para 67px (-3px) e largura adaptável no mobile para não cortar
  const submenuCenterClass =
    "absolute right-[67px] top-1/2 -translate-y-1/2 bg-slate-900/95 backdrop-blur-md rounded-2xl border shadow-2xl z-50 animate-in fade-in slide-in-from-right-5 duration-200 w-[calc(100vw-85px)] lg:w-80";

  return (
    <div className="relative flex flex-col items-end group/main">
      <button
        onClick={() => {
          setIsOpenMobile(!isOpenMobile);
          if (isOpenMobile) setActiveSubmenu(null);
        }}
        className={`w-14 h-14 rounded-full shadow-2xl border-2 transition-all duration-300 flex items-center justify-center z-149 pointer-events-auto ${
          isOpenMobile
            ? "bg-slate-900 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.6)]"
            : "bg-slate-600 border-slate-500 hover:border-blue-500"
        }`}
      >
        <LuMenu
          size={24}
          className={isOpenMobile ? "rotate-90 text-blue-400" : ""}
        />
      </button>

      <div
        className={`flex flex-col gap-3 transition-all duration-300 pt-3 ${isOpenMobile ? "visible opacity-100" : "invisible opacity-0"}`}
      >
        {/* 1. CRONOGRAMA */}
        <div className="relative group/time flex flex-col items-end pointer-events-auto">
          <button
            onClick={() => toggleSubmenu("time")}
            className="w-14 h-14 bg-orange-500 text-white rounded-full shadow-xl border-2 border-orange-300 hover:scale-105 transition-all flex items-center justify-center"
          >
            <LuClock size={22} />
          </button>

          {activeSubmenu === "time" && (
            <div
              className={`${submenuCenterClass} p-4 space-y-4 border-orange-500/30`}
            >
              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                <span className="text-[10px] font-black uppercase text-slate-400">
                  Cronograma
                </span>
                <span className="text-[9px] font-bold text-orange-400">
                  {veiculoAtivo === "TODOS" ? "GERAL" : `V${veiculoAtivo}`}
                </span>
              </div>
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-slate-500 uppercase italic">
                  Fixar um ponto
                </label>
                <select
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-[11px] text-white"
                  value={selectedWpId}
                  onChange={(e) => setSelectedWpId(e.target.value)}
                >
                  {waypointsFiltrados.map((wp, idx) => (
                    <option key={`opt-${wp.id}-${idx}`} value={wp.id}>
                      {wp.id.includes("GARAGEM")
                        ? `🏠 ${wp.nome}`
                        : `📍 ${wp.nome}`}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <input
                    type="datetime-local"
                    value={inputValue}
                    onFocus={() => setIsEditing(true)}
                    onBlur={() => setTimeout(() => setIsEditing(false), 200)}
                    onChange={(e) => setInputValue(e.target.value)}
                    className="flex-1 bg-white rounded-lg p-2 text-xs text-slate-900 font-bold"
                  />
                  <button
                    onClick={() => {
                      ajustarHorarioPorCidade(selectedWpId, inputValue);
                      setIsEditing(false);
                    }}
                    disabled={!mudouPontoFixo}
                    className={`px-3 rounded-lg transition-all ${mudouPontoFixo ? "bg-green-600 text-white shadow-lg active:scale-95" : "bg-slate-700 text-slate-500 opacity-40 cursor-not-allowed"}`}
                  >
                    <LuCheck size={18} />
                  </button>
                </div>
              </div>

              {pontoDesembarque && (
                <div className="space-y-1.5 pt-2 border-t border-slate-800">
                  <label className="text-[9px] font-black text-orange-400 uppercase">
                    Horário de Saída (Volta)
                  </label>
                  <p className="text-[10px] text-slate-500 ">
                    Local: {pontoDesembarque.nome}
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="datetime-local"
                      value={inputRetorno}
                      min={formatarParaInputLiteral(pontoDesembarque.previsao)}
                      onChange={(e) => setInputRetorno(e.target.value)}
                      className="flex-1 bg-orange-50 rounded-lg p-2 text-xs text-slate-900 font-bold border border-orange-200 outline-none"
                    />
                    <button
                      onClick={() =>
                        ajustarHorarioRetorno(pontoDesembarque.id, inputRetorno)
                      }
                      disabled={!mudouVolta}
                      className={`px-3 rounded-lg transition-all ${mudouVolta ? "bg-orange-600 text-white shadow-lg active:scale-95" : "bg-slate-700 text-slate-500 opacity-40 cursor-not-allowed"}`}
                    >
                      <LuCheck size={18} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 2. ROTEIRO DETALHADO */}
        <div className="relative group/rota flex flex-col items-end pointer-events-auto">
          <button
            onClick={() => toggleSubmenu("rota")}
            className="w-14 h-14 bg-blue-600 text-white rounded-full shadow-xl border-2 border-blue-400 hover:scale-105 transition-all flex items-center justify-center"
          >
            <LuMap size={22} />
          </button>
          {activeSubmenu === "rota" && (
            <div
              className={`${submenuCenterClass} border-slate-700 overflow-hidden`}
            >
              <div className="p-3 border-b border-slate-700 bg-slate-800/80 flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-slate-400">
                  Roteiro{" "}
                  {veiculoAtivo !== "TODOS" ? `V${veiculoAtivo}` : "Geral"}
                </span>
                <span className="text-[10px] font-bold bg-blue-600 px-2 py-0.5 rounded-full">
                  {totalKm.toFixed(0)} KM
                </span>
              </div>
              <div className="p-2 space-y-4 max-h-[60vh] overflow-y-auto">
                {waypointsMatriz.map((rota, idx) => {
                  const vId = idx + 1;
                  if (veiculoAtivo !== "TODOS" && veiculoAtivo !== vId)
                    return null;
                  return (
                    <div key={`itinerario-v-${idx}`} className="space-y-1">
                      <div className="px-2 py-1 bg-slate-800 rounded text-[9px] font-black text-blue-400 uppercase">
                        Veículo {vId}
                      </div>
                      <CardRotas
                        formatarTempo={formatarTempo}
                        removerPonto={removerPonto}
                        veiculo={veiculo}
                        waypoints={rota}
                        focarNoPonto={focarNoPonto}
                        focarNoPontoToZoom={focarNoPontoToZoom}
                        onHoverTrecho={onHoverTrecho}
                      />
                    </div>
                  );
                })}
              </div>
              <button
                onClick={() => gerarPDF(1)}
                className="w-full bg-slate-700 hover:bg-slate-600 py-4 font-black text-[10px] uppercase border-t border-slate-700"
              >
                <LuDownload size={14} className="inline mr-2" /> Relatório do
                Itinerário
              </button>
            </div>
          )}
        </div>

        {/* 3. CONFIGURAÇÃO DE IMPRESSÃO */}
        <div className="relative group/map-img flex flex-col items-end pointer-events-auto">
          <button
            onClick={() => toggleSubmenu("map-img")}
            className="w-14 h-14 bg-cyan-600 text-white rounded-full shadow-xl border-2 border-cyan-400 hover:scale-105 transition-all flex items-center justify-center"
          >
            <LuDownload size={22} />
          </button>
          {activeSubmenu === "map-img" && (
            <div
              className={`${submenuCenterClass} lg:w-72 p-4 space-y-4 border-cyan-500/30`}
            >
              <span className="text-[10px] font-black uppercase text-slate-400">
                Relatório Estratégico
              </span>
              <div className="space-y-2">
                <span className="text-[9px] font-bold text-slate-500 uppercase">
                  Veículos para Impressão
                </span>
                <div className="flex flex-wrap gap-2">
                  {waypointsMatriz.map((_, i) => (
                    <button
                      key={`toggle-v-${i}`}
                      onClick={() => {
                        const vId = i + 1;
                        setMapaConfig((prev) => ({
                          ...prev,
                          veiculosSelecionados:
                            prev.veiculosSelecionados.includes(vId)
                              ? prev.veiculosSelecionados.filter(
                                  (id) => id !== vId,
                                )
                              : [...prev.veiculosSelecionados, vId],
                        }));
                      }}
                      className={`px-3 py-1.5 rounded-md text-[10px] font-black transition-all ${mapaConfig.veiculosSelecionados.includes(i + 1) ? "bg-cyan-600 text-white" : "bg-slate-800 text-slate-500"}`}
                    >
                      Veículo {i + 1}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2 border-t border-slate-800 pt-3">
                {[
                  { label: "Exibir Cabeçalho", key: "exibirCabecalho" },
                  { label: "Incluir Mapa Visual", key: "mostrarMapa" },
                  {
                    label: "Lista de Passageiros",
                    key: "mostrarListaPassageiros",
                  },
                ].map((item) => (
                  <button
                    key={item.key}
                    onClick={() =>
                      setMapaConfig((p) => ({
                        ...p,
                        [item.key]: !p[item.key as keyof MapaImagemConfig],
                      }))
                    }
                    className="flex items-center justify-between w-full text-[10px] font-bold text-slate-300 p-1"
                  >
                    <span>{item.label}</span>
                    <div
                      className={`w-3 h-3 rounded-sm border ${mapaConfig[item.key as keyof MapaImagemConfig] ? "bg-cyan-500 border-cyan-400" : "border-slate-600"}`}
                    />
                  </button>
                ))}
              </div>
              <button
                onClick={() => baixarExtrategiaDeRotas(mapaConfig)}
                className={`w-full py-3 rounded-xl font-black text-[11px] uppercase flex items-center justify-center gap-2 transition-all ${mapaConfig.veiculosSelecionados.length > 0 ? "bg-cyan-600 text-white shadow-lg" : "bg-slate-800 text-slate-600 cursor-not-allowed"}`}
              >
                <LuDownload size={16} /> Gerar Estratégia
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
