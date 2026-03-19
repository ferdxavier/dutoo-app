import type { BusTrip } from "@dutoo/core";
import L from "leaflet";
import { useEffect, useMemo, useRef } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import type { Waypoint } from "../RotaAntt";
import { MapControls } from "./MapControls";
import { PopPinDetail } from "./PopPinDetail";

/* ================================
   ICONES
================================ */

const VoltaIcon = L.icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const FocusIcon = L.icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [26, 42],
  iconAnchor: [13, 42],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

/* ================================
   TYPES
================================ */

interface MapContainerDutooProps {
  isMobile: boolean;
  bounds: L.LatLngBoundsExpression | null;
  isSidebarOpen: boolean;
  rotaPolilinha: [number, number][];
  waypoints: Waypoint[];
  defaultIcon: L.Icon;
  removerPonto: (id: string, passagem?: BusTrip) => void;
  addPassagemAoPonto: (id: string, passagem?: BusTrip) => void;
  isCapturing?: boolean;
  pontoFoco?: [number, number];
  pontoZoom?: { lat: number; lng: number; zoom: number };
  trechoDestaque?: [[number, number], [number, number]] | null;
  onChangeVehicle: (id: string, index: number) => void;
  rotaHovered?: Waypoint[] | null;
}

/* ================================
   FLY TO HANDLER
================================ */

function MapFlyHandler({
  pontoZoom,
}: {
  pontoZoom?: { lat: number; lng: number; zoom: number };
}) {
  const map = useMap();
  const lastZoomCoords = useRef("");

  useEffect(() => {
    if (!pontoZoom) {
      lastZoomCoords.current = "";
      return;
    }
    const key = `${pontoZoom.lat}-${pontoZoom.lng}-${pontoZoom.zoom}`;
    if (lastZoomCoords.current !== key) {
      map.flyTo([pontoZoom.lat, pontoZoom.lng], pontoZoom.zoom, {
        duration: 1.5,
        easeLinearity: 0.25,
      });
      lastZoomCoords.current = key;
    }
  }, [pontoZoom, map]);
  return null;
}

/* ================================
   COMPONENTE PRINCIPAL
================================ */

export function MapContainerDutoo({
  isMobile,
  bounds,
  rotaPolilinha,
  waypoints,
  defaultIcon,
  removerPonto,
  addPassagemAoPonto,
  isSidebarOpen,
  isCapturing = false,
  pontoFoco,
  pontoZoom,
  trechoDestaque,
  rotaHovered = null,
}: MapContainerDutooProps) {
  // 1. Projeção Geodésica (Linha Reta) para o veículo focado no menu (Hover)
  const polylinePreview = useMemo(() => {
    if (!rotaHovered || rotaHovered.length < 2) return null;
    return rotaHovered
      .filter((wp) => wp.lat !== 0 && wp.lng !== 0)
      .map((wp) => [wp.lat, wp.lng] as [number, number]);
  }, [rotaHovered]);

  // Dentro do MapContainerDutoo
  useEffect(() => {
    // Se for o mapa de captura, ele deve ignorar mudanças nos estados globais de 'pontoFoco'
    // ou 'veiculoAtivo' que venham da interação do usuário na Sidebar.
    if (isCapturing) {
      // Lógica para travar o mapa em uma visão específica de exportação
    }
  }, [isCapturing]);

  // 2. Lógica para extrair o segmento exato da polilinha da estrada para o destaque
  const polylineDestaque = useMemo(() => {
    if (!trechoDestaque || rotaPolilinha.length === 0) return null;

    const [latA, lngA] = trechoDestaque[0];
    const [latB, lngB] = trechoDestaque[1];

    let iA = -1;
    let iB = -1;
    let dMinA = Infinity;
    let dMinB = Infinity;

    rotaPolilinha.forEach((p, i) => {
      const dA = Math.sqrt(Math.pow(p[0] - latA, 2) + Math.pow(p[1] - lngA, 2));
      if (dA < dMinA) {
        dMinA = dA;
        iA = i;
      }
    });

    rotaPolilinha.forEach((p, i) => {
      const dB = Math.sqrt(Math.pow(p[0] - latB, 2) + Math.pow(p[1] - lngB, 2));
      const distIndice = Math.abs(i - iA);
      if (dB < dMinB && distIndice < rotaPolilinha.length * 0.2) {
        dMinB = dB;
        iB = i;
      }
    });

    if (iA === -1 || iB === -1) return null;
    const start = Math.min(iA, iB);
    const end = Math.max(iA, iB);

    const waypointDestino = [...waypoints].reverse().find((w) => {
      const match =
        Math.abs(w.lat - latB) < 0.001 && Math.abs(w.lng - lngB) < 0.001;
      if (!match) return false;
      const noFimDaRota = iB > rotaPolilinha.length * 0.5;
      return noFimDaRota ? w.isVolta || w.id.includes("RETORNO") : !w.isVolta;
    });

    const isRetorno =
      waypointDestino?.isVolta ||
      waypointDestino?.id.includes("RETORNO") ||
      waypointDestino?.id.includes("volta");

    return {
      pontos: rotaPolilinha.slice(start, end + 1),
      cor: isRetorno ? "#a855f7" : "#3b82f6",
    };
  }, [trechoDestaque, rotaPolilinha, waypoints]);

  // 3. Divisão de Ida e Volta
  const indexPontoInversao = waypoints.findIndex(
    (w) =>
      w.id.includes("volta") ||
      w.id.includes("retorno-direto") ||
      w.id === "GARAGEM_RETORNO",
  );

  let polylineIda: [number, number][] = rotaPolilinha;
  let polylineVolta: [number, number][] = [];

  if (indexPontoInversao !== -1 && rotaPolilinha.length > 0) {
    const pontoDestino = waypoints[indexPontoInversao - 1];
    let closestIndex = Math.floor(rotaPolilinha.length / 2);
    if (pontoDestino) {
      let minDistance = Infinity;
      for (let i = 0; i < rotaPolilinha.length; i++) {
        const dist = Math.sqrt(
          Math.pow(rotaPolilinha[i][0] - pontoDestino.lat, 2) +
            Math.pow(rotaPolilinha[i][1] - pontoDestino.lng, 2),
        );
        if (dist < minDistance) {
          minDistance = dist;
          closestIndex = i;
        }
      }
    }
    polylineIda = rotaPolilinha.slice(0, closestIndex + 1);
    polylineVolta = rotaPolilinha.slice(closestIndex);
  }

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={[-14.78, -60.92]}
        zoom={4.3}
        zoomSnap={0.5}
        zoomDelta={0.5}
        doubleClickZoom={false}
        zoomControl={false}
        className="h-full w-full"
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapFlyHandler pontoZoom={pontoZoom} />

        {/* --- CAMADA: PREVIEW HOVER (Geodésica/Linha Reta) --- */}
        {polylinePreview && (
          <Polyline
            positions={polylinePreview}
            pathOptions={{
              color: "#06b6d4", // Cyan 500
              weight: 3,
              dashArray: "8, 12",
              opacity: 0.6,
              lineJoin: "round",
            }}
          />
        )}

        {/* --- CAMADA: ROTAS CALCULADAS (Estrada) --- */}
        {polylineIda.length > 0 && (
          <Polyline
            positions={polylineIda}
            pathOptions={{ color: "#2563eb", weight: 5 }}
          />
        )}

        {polylineVolta.length > 0 && (
          <Polyline
            positions={polylineVolta}
            pathOptions={{ color: "#7c3aed", weight: 5, dashArray: "10,10" }}
          />
        )}

        {/* --- CAMADA: DESTAQUE DE TRECHO --- */}
        {polylineDestaque && polylineDestaque.pontos.length > 1 && (
          <Polyline
            positions={polylineDestaque.pontos}
            pathOptions={{
              color: polylineDestaque.cor,
              weight: 14,
              opacity: 1,
              lineCap: "round",
              lineJoin: "round",
              pane: "markerPane",
            }}
          />
        )}

        {/* --- CAMADA: MARCADORES --- */}
        {waypoints.map((wp) => {
          // 1. Definição de estados do ponto
          const isVolta =
            wp.id.includes("volta") ||
            wp.id.includes("retorno-direto") ||
            wp.id === "GARAGEM_RETORNO";

          const isFocado =
            (pontoFoco?.[0] === wp.lat && pontoFoco?.[1] === wp.lng) ||
            (pontoZoom?.lat === wp.lat && pontoZoom?.lng === wp.lng);

          return (
            <Marker
              // Mantenha a KEY fixa para o marcador não sumir na captura do PDF
              key={wp.id}
              position={[wp.lat, wp.lng]}
              icon={isFocado ? FocusIcon : isVolta ? VoltaIcon : defaultIcon}
              zIndexOffset={isFocado ? 2000 : 0}
            >
              <Tooltip
                direction="top"
                offset={[0, -35]}
                // Se estiver capturando para PDF, forçamos o Tooltip a ficar visível
                permanent={isFocado}
                opacity={1}
              >
                <span className="font-black text-[10px]">
                  {wp.numPassageiros || 0} Pass.
                </span>
              </Tooltip>

              {/* Mantém as interações do usuário apenas quando NÃO for captura */}
              {!isCapturing && (
                <PopPinDetail
                  removerPonto={removerPonto}
                  waypoint={wp}
                  addPassagemAoPonto={addPassagemAoPonto}
                />
              )}
            </Marker>
          );
        })}

        {!isCapturing && (
          <MapControls pontoFoco={pontoFoco} isMobile={isMobile} />
        )}
        <MapResizeHandler isSidebarOpen={isSidebarOpen} />
        <MapRefocus
          points={waypoints}
          bounds={bounds}
          isCapturing={isCapturing}
          bloqueioAtivo={!!pontoFoco || !!pontoZoom}
        />
      </MapContainer>
    </div>
  );
}

/* ================================
   HANDLERS AUXILIARES
================================ */

function MapRefocus({
  points,
  bounds,
  isCapturing,
  bloqueioAtivo,
}: {
  points: Waypoint[];
  bounds: L.LatLngBoundsExpression | null;
  isCapturing: boolean;
  bloqueioAtivo: boolean;
}) {
  const map = useMap();
  const lastBoundsKey = useRef("");

  useEffect(() => {
    if (bloqueioAtivo) return;
    if (bounds) {
      const currentKey = JSON.stringify(bounds);
      if (lastBoundsKey.current !== currentKey) {
        map.fitBounds(bounds, {
          padding: isCapturing ? [20, 20] : [80, 80],
          animate: !isCapturing,
        });
        lastBoundsKey.current = currentKey;
      }
      return;
    }
    if (points.length > 0) {
      const cityBounds = L.latLngBounds(points.map((p) => [p.lat, p.lng]));
      map.fitBounds(cityBounds, { padding: [80, 80], animate: true });
    }
  }, [points, bounds, bloqueioAtivo, isCapturing, map]);
  return null;
}

function MapResizeHandler({ isSidebarOpen }: { isSidebarOpen: boolean }) {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 310);
    return () => clearTimeout(timer);
  }, [isSidebarOpen, map]);
  return null;
}
