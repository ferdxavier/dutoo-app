import L from "leaflet";
import { useEffect, useRef } from "react";
import { LuLocateFixed, LuMinus, LuPlus } from "react-icons/lu";
import { useMap } from "react-leaflet";

export function MapControls({
  pontoFoco,
  isMobile,
}: {
  pontoFoco?: [number, number];
  isMobile: boolean;
}) {
  const map = useMap();
  const ref = useRef<HTMLDivElement>(null);

  // 1. FOCO MANUAL (FLYTO) - Forçando execução imediata
  useEffect(() => {
    if (pontoFoco && pontoFoco[0] !== 0) {
      map.flyTo(pontoFoco, 14, { animate: true, duration: 1 });
    }
  }, [pontoFoco, map]);

  // 2. DESATIVAR PROPAGAÇÃO (Obrigatório para botões sobre o mapa)
  useEffect(() => {
    const el = ref.current;
    if (el) {
      // Impede que o Leaflet veja cliques, duplo-cliques e scroll
      L.DomEvent.disableClickPropagation(el);
      L.DomEvent.disableScrollPropagation(el);

      // Trava adicional específica para o evento de scroll (wheel)
      const stopScroll = (e: Event) => {
        e.stopPropagation();
      };

      el.addEventListener("wheel", stopScroll, { passive: false });
      el.addEventListener("mousewheel", stopScroll, { passive: false });

      return () => {
        el.removeEventListener("wheel", stopScroll);
        el.removeEventListener("mousewheel", stopScroll);
      };
    }
  }, []);

  const handleZoomIn = (e: React.MouseEvent) => {
    e.stopPropagation();
    map.zoomIn(0.5); // Aumentei para 1 para o efeito ser visível
  };

  const handleZoomOut = (e: React.MouseEvent) => {
    e.stopPropagation();
    map.zoomOut(0.5);
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();

    // Busca direta na instância do mapa, ignorando filtros do React
    const allMarkers: L.LatLng[] = [];
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        allMarkers.push(layer.getLatLng());
      }
    });
    let mobilePadding = isMobile ? 15 : 70;
    if (allMarkers.length > 0) {
      map.fitBounds(L.latLngBounds(allMarkers), {
        padding: [mobilePadding, mobilePadding],
      });
    } else {
      map.setView([-14.78, -60.92], 4.3);
    }
  };

  return (
    // Removi classes Leaflet padrão que podem estar bugadas no seu CSS e usei Absolute puro
    <div
      ref={ref}
      // Usei z-[1001] para garantir que fique acima de qualquer layer do Leaflet
      className="absolute bottom-45 lg:bottom-28 right-2 flex flex-col gap-2 z-[490]"
      style={{
        pointerEvents: "auto", // Permite interação nos botões
        isolation: "isolate", // Garante um novo contexto de renderização
      }}
    >
      <button
        onClick={handleZoomIn}
        type="button"
        className="bg-white p-2 rounded-xl shadow-2xl border border-slate-200 text-slate-800 hover:bg-slate-100 active:scale-90 transition-all cursor-pointer"
      >
        <LuPlus size={14} strokeWidth={3} />
      </button>
      <button
        onClick={handleZoomOut}
        type="button"
        className="bg-white p-2 rounded-xl shadow-2xl border border-slate-200 text-slate-800 hover:bg-slate-100 active:scale-90 transition-all cursor-pointer"
      >
        <LuMinus size={14} strokeWidth={3} />
      </button>
      <button
        onClick={handleReset}
        type="button"
        className="bg-blue-600 p-2 rounded-xl shadow-2xl border border-blue-700 text-white mt-2 hover:bg-blue-700 active:scale-90 transition-all cursor-pointer"
      >
        <LuLocateFixed size={14} strokeWidth={2.5} />
      </button>
    </div>
  );
}
