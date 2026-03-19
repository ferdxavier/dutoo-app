import { useRef } from "react";
import { LuArrowRight, LuTimer, LuTrash2, LuTruck } from "react-icons/lu";
import { VELOCIDADE, type Waypoint } from "../RotaAntt";

interface CardRotasProps {
  waypoints: Waypoint[];
  veiculo: "onibus" | "passeio";
  removerPonto: (value: string) => void;
  formatarTempo: (value: number) => string;
  focarNoPonto?: (lat: number, lng: number) => void;
  focarNoPontoToZoom?: (lat: number, lng: number) => void;
  // Nova prop para enviar as coordenadas do trecho ao passar o mouse
  onHoverTrecho?: (
    inicio: [number, number] | null,
    fim: [number, number] | null,
  ) => void;
}

export function CardRotas({
  waypoints,
  veiculo,
  removerPonto,
  formatarTempo,
  focarNoPonto,
  focarNoPontoToZoom,
  onHoverTrecho,
}: CardRotasProps) {
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  return (
    <div className="max-h-87.5 overflow-y-auto p-2 space-y-2 custom-scrollbar">
      {waypoints.map((wp, idx) => {
        // ---------------------------------------
        // 1. Identifica se o ponto pertence ao trajeto de retorno
        const isVolta =
          wp.isVolta ||
          wp.id.includes("volta") ||
          wp.id.includes("retorno-direto") ||
          wp.id === "GARAGEM_RETORNO";

        // 2. Identifica o último ponto da ida (ex: Prata ou Itatira no Ceará)
        const isUltimoPontoIda =
          !isVolta &&
          waypoints[idx + 1] &&
          (waypoints[idx + 1].isVolta ||
            waypoints[idx + 1].id.includes("volta") ||
            waypoints[idx + 1].id === "GARAGEM_RETORNO");

        // 3. Identifica o início visual da cor roxa no card
        const isPrimeiroPontoVolta =
          isVolta &&
          waypoints[idx - 1] &&
          !waypoints[idx - 1].isVolta &&
          waypoints[idx - 1].id !== "GARAGEM_RETORNO" &&
          !waypoints[idx - 1].id.includes("volta");

        const minutosTrecho = wp.kmTrecho
          ? Math.floor(
              (wp.kmTrecho /
                (veiculo === "onibus"
                  ? VELOCIDADE.onibus
                  : VELOCIDADE.passeio)) *
                60,
            )
          : 0;

        const getTargetCoords = () => {
          return { lat: wp.lat, lng: wp.lng };
        };

        const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
          e.stopPropagation();
          const coords = getTargetCoords();

          if (e.detail === 1) {
            if (clickTimer.current) clearTimeout(clickTimer.current);
            clickTimer.current = setTimeout(() => {
              focarNoPonto?.(coords.lat, coords.lng);
            }, 220);
          }

          if (e.detail === 2) {
            if (clickTimer.current) {
              clearTimeout(clickTimer.current);
              clickTimer.current = null;
            }
            focarNoPontoToZoom?.(coords.lat, coords.lng);
          }
        };

        return (
          <div
            key={wp.id}
            onClick={handleClick}
            onMouseEnter={() => {
              if (idx > 0) {
                // Pegamos o ponto anterior e o atual para definir o "Caminho"
                const pontoA = waypoints[idx - 1];
                const pontoB = wp;

                // IMPORTANTE: Enviamos exatamente as coordenadas que o OSRM usou
                onHoverTrecho?.(
                  [pontoA.lat, pontoA.lng],
                  [pontoB.lat, pontoB.lng],
                );
              }
            }}
            onMouseLeave={() => {
              onHoverTrecho?.(null, null);
            }}
            className={`bg-slate-800/40 border cursor-pointer active:scale-[0.98] select-none ${
              isVolta
                ? "border-purple-500/40 shadow-[0_0_10px_rgba(124,58,237,0.1)]"
                : isUltimoPontoIda
                  ? "border-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.2)]"
                  : "border-slate-700/50"
            } px-4 py-2 rounded-2xl relative group hover:border-blue-500/50 transition-all duration-300`}
          >
            {/* TAGS DE ESTADO DA ROTA */}
            {idx === 0 && (
              <span className="absolute -top-2 left-4 bg-blue-600 text-[7px] font-black px-2 py-0.5 rounded-full uppercase text-white z-10 shadow-sm">
                Início da Viagem
              </span>
            )}
            {isUltimoPontoIda && !isVolta && (
              <span className="absolute -top-2 left-4 bg-emerald-600 text-[7px] font-black px-2 py-0.5 rounded-full uppercase text-white z-10 shadow-sm">
                Ponto de Destino
              </span>
            )}
            {isPrimeiroPontoVolta && (
              <span className="absolute -top-2 left-4 bg-purple-600 text-[7px] font-black px-2 py-0.5 rounded-full uppercase text-white z-10 shadow-sm">
                Início do Retorno
              </span>
            )}

            <button
              onClick={(e) => {
                e.stopPropagation();
                removerPonto(wp.id);
              }}
              className="absolute top-2 right-2 p-2 text-slate-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all z-20"
            >
              <LuTrash2 size={14} />
            </button>

            <div className="flex justify-between items-start mb-2 pr-6">
              <div className="flex flex-col">
                <h3
                  className={`text-[10px] font-black uppercase ${isVolta ? "text-purple-400" : "text-blue-400"} leading-tight`}
                >
                  {idx === 0 ? (
                    <span>ORIGEM: {wp.nome}</span>
                  ) : (
                    <span className="flex items-center">
                      <span className="truncate max-w-[100px] opacity-60 font-bold">
                        {waypoints[idx - 1].nome.trim()}
                      </span>
                      <LuArrowRight size={10} className="mx-1 shrink-0" />
                      <span className="truncate max-w-[120px]">
                        {wp.nome.trim()}
                      </span>
                    </span>
                  )}
                </h3>

                <span className="text-[9px] text-slate-500 font-bold mt-1 uppercase tracking-wider">
                  {isVolta ? "Retornando • " : "Ida • "}{" "}
                  {wp.kmAcumulado?.toFixed(1)} km total
                </span>
              </div>
            </div>

            <div
              className={`grid grid-cols-3 gap-2 mt-2 text-[10px] text-slate-300 font-bold border-t ${
                isVolta ? "border-purple-500/20" : "border-slate-700/50"
              } pt-2`}
            >
              {/* KM do Trecho */}
              <div className="flex items-center gap-1">
                <LuTruck
                  size={12}
                  className={isVolta ? "text-purple-500" : "text-blue-500"}
                />
                <span>{wp.kmTrecho?.toFixed(1)} km</span>
              </div>

              {/* Tempo Estimado */}
              <div className="flex items-center gap-1">
                <LuTimer
                  size={12}
                  className={isVolta ? "text-purple-500" : "text-blue-500"}
                />
                <span>
                  {idx === 0 ? "Início" : formatarTempo(minutosTrecho)}
                </span>
              </div>

              {/* Data e Hora de Previsão (DD/MM/AA HH:MM) */}
              <div className="flex justify-end">
                <div
                  className={`flex flex-col items-end border px-2 py-0.5 rounded-lg leading-tight shadow-sm ${
                    isVolta
                      ? "bg-purple-600/10 text-purple-400 border-purple-500/30"
                      : "bg-blue-600/10 text-blue-400 border-blue-500/30"
                  }`}
                >
                  <span className="text-[8px] font-black tracking-tighter opacity-80 uppercase">
                    {wp.previsao && !wp.previsao.includes("Indisponível")
                      ? new Date(wp.previsao).toLocaleDateString("pt-BR", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "2-digit",
                        })
                      : "--/--/--"}
                  </span>
                  <span className="text-[10px] font-black">
                    {wp.previsao && !wp.previsao.includes("Indisponível")
                      ? new Date(wp.previsao).toLocaleTimeString("pt-BR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "--:--"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
