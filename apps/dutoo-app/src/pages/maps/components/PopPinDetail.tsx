import type { BusCity, BusTrip } from "@dutoo/core";
import L from "leaflet";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  LuArrowLeft,
  LuArrowRight,
  LuBus,
  LuChevronRight,
  LuInfo,
  LuLoader,
  LuMapPin,
  LuSearch,
  LuTicket,
  LuTrash2,
} from "react-icons/lu";
import { Popup } from "react-leaflet";
import GeneralServiceManager from "../../../services/api/GeneralServiceManager";
import type { Waypoint } from "../RotaAntt";

interface PopPinDetailProps {
  waypoint: Waypoint;
  removerPonto: (id: string) => void;
  addPassagemAoPonto: (id: string, passagem?: BusTrip) => void;
}

export function PopPinDetail({
  waypoint,
  removerPonto,
  addPassagemAoPonto,
}: PopPinDetailProps) {
  const [showClickBus, setShowClickBus] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Estados de Origem
  const [buscaOrigem, setBuscaOrigem] = useState("");
  const [cidadesOrigem, setCidadesOrigem] = useState<BusCity[]>([]);
  const [origemSelecionada, setOrigemSelecionada] = useState<BusCity | null>(
    null,
  );

  // Estados de Destino
  const [buscaDestino, setBuscaDestino] = useState("");
  const [cidadesDestino, setCidadesDestino] = useState<BusCity[]>([]);
  const [destinoSelecionado, setDestinoSelecionado] = useState<BusCity | null>(
    null,
  );

  const [passagens, setPassagens] = useState<BusTrip[]>([]);
  const [dataViagem, setDataViagem] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [passagemEscolhida, setPassagemEscolhida] = useState<BusTrip | null>(
    null,
  );

  const handleIndexarClickBus = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (loading) return;
    setLoading(true);
    setShowClickBus(true);
    setHasSearched(false);
    const nomeLimpo = waypoint.nome.split("-")[0].trim();
    setBuscaOrigem(nomeLimpo);
    try {
      const res = await GeneralServiceManager.buscarCidades(nomeLimpo);
      if (res.success && res.data) {
        setCidadesOrigem(res.data);
        if (res.data.length === 1) setOrigemSelecionada(res.data[0]);
      }
    } catch (err) {
      toast.error("Erro ao indexar.");
    } finally {
      setLoading(false);
    }
  };

  const pesquisarCidades = async (
    e: React.MouseEvent,
    termo: string,
    isOrigem: boolean,
  ) => {
    e.stopPropagation();
    if (termo.length < 3 || loading) return;
    setLoading(true);
    setHasSearched(true);
    try {
      const res = await GeneralServiceManager.buscarCidades(termo);
      if (res.success && res.data) {
        isOrigem ? setCidadesOrigem(res.data) : setCidadesDestino(res.data);
      }
    } finally {
      setLoading(false);
    }
  };

  const buscarPassagens = async (e: React.MouseEvent, destino: BusCity) => {
    e.stopPropagation();
    if (!origemSelecionada || loading) return;
    setDestinoSelecionado(destino);
    setLoading(true);
    setHasSearched(true);
    try {
      const res = await GeneralServiceManager.buscarPassagens(
        origemSelecionada.slug,
        destino.slug,
        dataViagem,
      );
      if (res.success && res.data) {
        const trips =
          res.data.opcoes || (Array.isArray(res.data) ? res.data : []);
        setPassagens([...trips].sort((a, b) => a.preco - b.preco));
      }
    } finally {
      setLoading(false);
    }
  };

  // Helper para feedback de "Nada encontrado"
  const EmptyState = ({ message }: { message: string }) => (
    <div className="flex flex-col items-center justify-center py-6 px-4 bg-white rounded-md border border-dashed border-slate-200">
      <LuInfo size={20} className="text-slate-300 mb-2" />
      <p className="text-[10px] font-bold text-slate-400 uppercase text-center">
        {message}
      </p>
    </div>
  );

  return (
    <Popup
      minWidth={300}
      maxWidth={320}
      closeButton={false}
      className="custom-popup-strategy"
      zIndex={499}
      onOpen={(e: any) => {
        const container = e.target._container;
        L.DomEvent.disableClickPropagation(container);
        L.DomEvent.disableScrollPropagation(container);
      }}
    >
      <div
        className={`flex flex-col gap-2.5 font-sans p-2 transition-opacity ${loading ? "opacity-80" : "opacity-100"}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex justify-between items-center gap-3 mb-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`p-2 rounded-md shrink-0 ${showClickBus ? "bg-orange-500" : "bg-slate-100"}`}
            >
              {loading && !showClickBus ? (
                <LuLoader size={18} className="animate-spin text-orange-500" />
              ) : (
                <LuBus
                  size={18}
                  className={showClickBus ? "text-white" : "text-slate-600"}
                />
              )}
            </div>
            <p className="text-[13px] font-black text-slate-900 uppercase truncate leading-tight">
              {waypoint.nome}
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={handleIndexarClickBus}
              className="text-orange-500 hover:bg-orange-50 p-2 rounded-full"
            >
              <LuSearch size={18} strokeWidth={3} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation(); // Impede que o Leaflet entenda como clique no mapa
                e.nativeEvent.stopImmediatePropagation();
                // if (window.confirm("Deseja remover este ponto?")) {
                removerPonto(waypoint.id);
                //  }
              }}
              className="text-red-500 hover:bg-red-50 p-3 sm:p-2 rounded-full active:bg-red-100 transition-colors"
              title="Remover ponto"
            >
              <LuTrash2 size={22} strokeWidth={2.5} />{" "}
              {/* Ícone levemente maior no mobile */}
            </button>
          </div>
        </div>

        {showClickBus && (
          <div className="mt-1 p-3.5 bg-slate-50 rounded-lg border border-orange-200 animate-in fade-in slide-in-from-top-1">
            <div className="flex justify-between items-center mb-3.5">
              <h4 className="text-[10px] font-black text-orange-600 uppercase flex items-center gap-2">
                {loading && <LuLoader size={12} className="animate-spin" />}
                Pesquisa passagem
              </h4>
              {destinoSelecionado && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setDestinoSelecionado(null);
                    setPassagens([]);
                    setHasSearched(false);
                  }}
                  className="text-[10px] font-bold text-slate-400 hover:text-orange-500 flex items-center gap-1 uppercase"
                >
                  <LuArrowLeft size={12} /> Voltar
                </button>
              )}
            </div>

            <div className="space-y-3.5">
              {destinoSelecionado ? (
                <div className="space-y-3">
                  <div className="max-h-44 overflow-y-auto space-y-2.5 pr-1 custom-scrollbar">
                    {passagens.length > 0
                      ? passagens.map((trip, idx) => (
                          <button
                            key={idx}
                            onClick={(e) => {
                              e.stopPropagation();
                              setPassagemEscolhida(trip);
                            }}
                            className={`w-full text-left p-3 rounded-lg border flex flex-col gap-1.5 transition-all ${passagemEscolhida === trip ? "bg-emerald-50 border-emerald-500" : "bg-white border-slate-200"}`}
                          >
                            <div className="flex justify-between items-center text-[10px] font-black uppercase">
                              <span className="truncate max-w-28">
                                {trip.empresa}
                              </span>
                              <span className="text-emerald-600">
                                {new Intl.NumberFormat("pt-BR", {
                                  style: "currency",
                                  currency: "BRL",
                                }).format(trip.preco)}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[11px] font-bold text-slate-900">
                              {trip.horario_saida} <LuArrowRight size={12} />{" "}
                              {trip.horario_chegada}
                            </div>
                          </button>
                        ))
                      : !loading &&
                        hasSearched && (
                          <EmptyState message="Nenhum horário disponível para esta data." />
                        )}
                  </div>
                  {passagemEscolhida && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addPassagemAoPonto(waypoint.id, passagemEscolhida);
                      }}
                      className="w-full py-3.5 bg-emerald-600 text-white rounded-lg flex items-center justify-center gap-3 shadow-md"
                    >
                      <LuTicket size={16} />
                      <span className="text-[11px] font-black uppercase">
                        Vincular Passagem
                      </span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-3.5">
                  {!origemSelecionada ? (
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <input
                          placeholder="Pesquisar Origem..."
                          className="flex-1 p-2.5 bg-white border rounded text-[11px] font-bold outline-none"
                          value={buscaOrigem}
                          onChange={(e) => setBuscaOrigem(e.target.value)}
                        />
                        <button
                          onClick={(e) =>
                            pesquisarCidades(e, buscaOrigem, true)
                          }
                          className="bg-orange-500 text-white px-3 rounded"
                        >
                          <LuSearch size={14} />
                        </button>
                      </div>
                      <div className="max-h-36 overflow-y-auto space-y-2">
                        {cidadesOrigem.length > 0
                          ? cidadesOrigem.map((c) => (
                              <button
                                key={c.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOrigemSelecionada(c);
                                  setHasSearched(false);
                                }}
                                className="w-full flex items-center justify-between bg-white p-3 rounded-md border border-slate-200 text-[11px] font-bold text-slate-700 hover:border-orange-300"
                              >
                                {c.name} <LuChevronRight size={14} />
                              </button>
                            ))
                          : !loading &&
                            hasSearched && (
                              <EmptyState message="Cidade não encontrada." />
                            )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2.5 bg-orange-100 p-3 rounded border border-orange-200">
                        <LuMapPin size={14} className="text-orange-600" />
                        <span className="text-[10px] font-black text-orange-700 uppercase truncate">
                          {origemSelecionada.name}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setOrigemSelecionada(null);
                            setCidadesOrigem([]);
                            setHasSearched(false);
                          }}
                          className="ml-auto text-[9px] font-bold underline uppercase text-orange-800"
                        >
                          Trocar
                        </button>
                      </div>

                      <div className="flex gap-2 items-center w-full">
                        <input
                          type="date"
                          value={dataViagem}
                          onChange={(e) => setDataViagem(e.target.value)}
                          className="w-32 p-2 bg-white border rounded text-[10px] font-bold outline-none shrink-0"
                        />
                        <div className="flex flex-1 gap-1 min-w-0">
                          <input
                            placeholder="Destino..."
                            className="flex-1 min-w-0 p-2 bg-white border rounded text-[10px] font-bold outline-none"
                            value={buscaDestino}
                            onChange={(e) => setBuscaDestino(e.target.value)}
                          />
                          <button
                            onClick={(e) =>
                              pesquisarCidades(e, buscaDestino, false)
                            }
                            className="bg-slate-800 text-white px-2.5 rounded shrink-0"
                          >
                            {loading ? (
                              <LuLoader size={13} className="animate-spin" />
                            ) : (
                              <LuSearch size={13} />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="max-h-36 overflow-y-auto space-y-2">
                        {cidadesDestino.length > 0
                          ? cidadesDestino.map((dest) => (
                              <button
                                key={dest.id}
                                onClick={(e) => buscarPassagens(e, dest)}
                                className="w-full flex items-center justify-between bg-white p-2.5 rounded border border-slate-100 text-[10px] font-bold text-slate-600"
                              >
                                {dest.name} <LuTicket size={14} />
                              </button>
                            ))
                          : !loading &&
                            hasSearched && (
                              <EmptyState message="Destino não encontrado." />
                            )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowClickBus(false);
              }}
              className="w-full mt-4 text-[10px] font-black text-slate-400 uppercase pt-3 border-t border-slate-200"
            >
              Fechar Painel
            </button>
          </div>
        )}

        {/* FOOTER - INFORMAÇÕES DO PONTO */}
        {!showClickBus && (
          <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-1">
            <div className="flex items-center bg-blue-600 px-3 py-1.5 rounded-sm">
              <span className="text-[12px] font-black text-white">
                {waypoint.numPassageiros || 0}
              </span>
              <span className="text-[9px] font-bold text-blue-100 ml-1.5 uppercase">
                Passageiros
              </span>
            </div>
            <div className="flex gap-4 items-center">
              <div className="flex flex-col items-end leading-[0.8]">
                <span className="text-[9px] font-bold text-slate-400 uppercase">
                  Chegada
                </span>
                <span className="text-[12px] font-black text-blue-600 mt-1">
                  {waypoint.previsao &&
                  !waypoint.previsao.includes("Indisponível")
                    ? new Date(waypoint.previsao).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "--:--"}
                </span>
              </div>
              {waypoint.previsaoRetorno &&
                !waypoint.previsaoRetorno.includes("Indisponível") && (
                  <div className="flex flex-col items-end leading-[0.8] border-l border-slate-200 pl-4">
                    <span className="text-[9px] font-bold text-orange-400 uppercase italic">
                      Volta
                    </span>
                    <span className="text-[12px] font-black text-orange-600">
                      {new Date(waypoint.previsaoRetorno).toLocaleTimeString(
                        "pt-BR",
                        { hour: "2-digit", minute: "2-digit" },
                      )}
                    </span>
                  </div>
                )}
            </div>
          </div>
        )}
      </div>
    </Popup>
  );
}
