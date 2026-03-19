import type { ATFRequest, ATFResponse, MunicipioIBGE } from "@dutoo/core";
import React, { useEffect, useRef, useState } from "react";
import { LuHistory, LuLoader, LuSearch, LuX } from "react-icons/lu";
import { VeiculoInput } from "./VeiculoInput";

interface Props {
  user: { razao: string; cnpj: string; fantasia: string };
  response?: ATFResponse;
}

export function FormEstadual({ user, response }: Props) {
  const [formData, setFormData] = useState<Partial<ATFRequest>>({
    tipoAtf: "",
    origem: "",
    destino: "",
    itinerario: "",
    placa: "",
    dataIda: new Date().toISOString().split("T")[0],
  });

  const [municipiosMG, setMunicipiosMG] = useState<MunicipioIBGE[]>([]);
  const [loadingMun, setLoadingMun] = useState(false);

  const [filtroOrigem, setFiltroOrigem] = useState("");
  const [showOrigem, setShowOrigem] = useState(false);
  const [filtroDestino, setFiltroDestino] = useState("");
  const [showDestino, setShowDestino] = useState(false);

  const containerRefOrigem = useRef<HTMLDivElement>(null);
  const containerRefDestino = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLoadingMun(true);
    fetch(
      `https://servicodados.ibge.gov.br/api/v1/localidades/estados/MG/municipios?orderBy=nome`,
    )
      .then((res) => res.json())
      .then((data) => {
        setMunicipiosMG(data);
        setLoadingMun(false);
      })
      .catch(() => setLoadingMun(false));

    const clickOutside = (e: MouseEvent) => {
      if (
        containerRefOrigem.current &&
        !containerRefOrigem.current.contains(e.target as Node)
      )
        setShowOrigem(false);
      if (
        containerRefDestino.current &&
        !containerRefDestino.current.contains(e.target as Node)
      )
        setShowDestino(false);
    };
    document.addEventListener("mousedown", clickOutside);
    return () => document.removeEventListener("mousedown", clickOutside);
  }, []);

  const munFiltradosOrigem = municipiosMG.filter((m) =>
    m.nome.toLowerCase().includes(filtroOrigem.toLowerCase()),
  );

  const munFiltradosDestino = municipiosMG.filter((m) =>
    m.nome.toLowerCase().includes(filtroDestino.toLowerCase()),
  );

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="p-6 space-y-6 bg-white rounded-b-2xl border-x border-b border-gray-100 shadow-sm">
      {/* HEADER */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
        <div className="flex flex-col">
          <label className="text-[9px] font-black text-gray-400 uppercase">
            Nome/Razão Social
          </label>
          <input
            disabled
            value={user?.razao || "CARREGANDO..."}
            className="bg-transparent font-bold text-blue-900 text-xs outline-none uppercase truncate"
          />
        </div>
        <div className="flex flex-col">
          <label className="text-[9px] font-black text-gray-400 uppercase">
            CPF/CNPJ
          </label>
          <input
            disabled
            value={user?.cnpj || "00.000.000/0000-00"}
            className="bg-transparent font-bold text-blue-900 text-xs outline-none"
          />
        </div>
        <div className="flex flex-col border-l border-gray-200 pl-4">
          <label className="text-[9px] font-black text-blue-500 uppercase">
            Número ATF
          </label>
          <span className="text-xs font-mono font-bold text-gray-400 italic uppercase">
            {response?.numeroAtf || "AGUARDANDO GERAÇÃO"}
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {/* VEÍCULO */}
        <div className="p-4 bg-blue-50/40 rounded-xl border border-blue-100 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-black text-gray-500 uppercase">
              Tipo ATF
            </label>
            <select
              name="tipoAtf"
              value={formData.tipoAtf}
              onChange={handleChange}
              className="p-2 border rounded-lg h-9.5 font-bold text-xs outline-blue-500 bg-white"
            >
              <option value="">Selecione...</option>
              <option value="EVENTUAL">Fretamento Eventual</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-black text-gray-500 uppercase">
              Veículo
            </label>
            <VeiculoInput
              value={formData.placa || ""}
              onSelect={(placa) => setFormData((p) => ({ ...p, placa }))}
              onClear={() => setFormData((p) => ({ ...p, placa: "" }))}
              labelInput={null}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* ORIGEM */}
          <div
            className="p-4 bg-emerald-50/40 rounded-xl border border-emerald-100 space-y-3"
            ref={containerRefOrigem}
          >
            <h4 className="text-[10px] font-black text-emerald-600 uppercase italic">
              Dados de Saída (Origem MG)
            </h4>

            <div className="relative">
              <div className="relative flex items-center">
                <input
                  type="text"
                  placeholder={
                    loadingMun ? "CARREGANDO..." : "PESQUISAR MUNICÍPIO..."
                  }
                  value={formData.origem || filtroOrigem}
                  onFocus={() => setShowOrigem(true)}
                  onChange={(e) => {
                    setFiltroOrigem(e.target.value);
                    setFormData((p) => ({ ...p, origem: "" }));
                    setShowOrigem(true);
                  }}
                  className="w-full p-2 pr-16 border rounded-lg font-bold text-xs uppercase outline-none focus:ring-2 focus:ring-emerald-500/20 bg-white min-h-9.5"
                />
                <div className="absolute right-2 flex items-center justify-end gap-1 w-12">
                  {(filtroOrigem || formData.origem) && (
                    <button
                      onClick={() => {
                        setFiltroOrigem("");
                        setFormData((p) => ({ ...p, origem: "" }));
                      }}
                      className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <LuX size={14} />
                    </button>
                  )}
                  <div className="w-5 flex justify-center">
                    {loadingMun ? (
                      <LuLoader
                        className="animate-spin text-gray-400"
                        size={14}
                      />
                    ) : (
                      <LuSearch className="text-gray-400" size={14} />
                    )}
                  </div>
                </div>
              </div>
              {showOrigem && munFiltradosOrigem.length > 0 && (
                <ul className="absolute z-50 w-full mt-1 max-h-48 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-xl py-1">
                  {munFiltradosOrigem.map((m) => (
                    <li
                      key={m.id}
                      onClick={() => {
                        setFormData((p) => ({ ...p, origem: m.nome }));
                        setFiltroOrigem(m.nome);
                        setShowOrigem(false);
                      }}
                      className="px-3 py-2 text-[10px] font-bold hover:bg-emerald-50 cursor-pointer uppercase border-b border-gray-50 last:border-0"
                    >
                      {m.nome}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                min={today}
                name="dataIda"
                value={formData.dataIda}
                onChange={handleChange}
                className="p-2 border rounded-lg font-bold text-xs uppercase outline-none focus:ring-2 focus:ring-emerald-200"
              />
              <input
                type="time"
                name="horaIda"
                value={formData.horaIda}
                onChange={handleChange}
                className="p-2 border rounded-lg font-bold text-xs outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>
            <input
              name="distanciaIda"
              placeholder="DISTÂNCIA IDA (KM)"
              type="tel"
              value={formData.distanciaIda}
              onChange={handleChange}
              className="w-full p-2 border rounded-lg font-bold text-xs outline-none focus:ring-2 focus:ring-emerald-200"
              onInput={(e) =>
                (e.currentTarget.value = e.currentTarget.value.replace(
                  /\D/g,
                  "",
                ))
              }
            />
          </div>

          {/* DESTINO */}
          <div
            className="p-4 bg-blue-50/40 rounded-xl border border-blue-100 space-y-3"
            ref={containerRefDestino}
          >
            <h4 className="text-[10px] font-black text-blue-600 uppercase italic">
              Dados de Retorno (Destino MG)
            </h4>

            <div className="relative">
              <div className="relative flex items-center">
                <input
                  type="text"
                  placeholder="PESQUISAR MUNICÍPIO..."
                  value={formData.destino || filtroDestino}
                  onFocus={() => setShowDestino(true)}
                  onChange={(e) => {
                    setFiltroDestino(e.target.value);
                    setFormData((p) => ({ ...p, destino: "" }));
                    setShowDestino(true);
                  }}
                  className="w-full p-2 pr-16 border rounded-lg font-bold text-xs uppercase outline-none focus:ring-2 focus:ring-blue-500/20 bg-white min-h-9.5"
                />
                <div className="absolute right-2 flex items-center justify-end gap-1 w-12">
                  {(filtroDestino || formData.destino) && (
                    <button
                      onClick={() => {
                        setFiltroDestino("");
                        setFormData((p) => ({ ...p, destino: "" }));
                      }}
                      className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <LuX size={14} />
                    </button>
                  )}
                  <div className="w-5 flex justify-center">
                    <LuSearch className="text-gray-400" size={14} />
                  </div>
                </div>
              </div>
              {showDestino && munFiltradosDestino.length > 0 && (
                <ul className="absolute z-50 w-full mt-1 max-h-48 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-xl py-1">
                  {munFiltradosDestino.map((m) => (
                    <li
                      key={m.id}
                      onClick={() => {
                        setFormData((p) => ({ ...p, destino: m.nome }));
                        setFiltroDestino(m.nome);
                        setShowDestino(false);
                      }}
                      className="px-3 py-2 text-[10px] font-bold hover:bg-blue-50 cursor-pointer uppercase border-b border-gray-50 last:border-0"
                    >
                      {m.nome}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                min={formData.dataIda || today}
                name="dataVolta"
                value={formData.dataVolta}
                onChange={handleChange}
                className="p-2 border rounded-lg font-bold text-xs uppercase outline-none focus:ring-2 focus:ring-blue-200"
              />
              <input
                type="time"
                name="horaVolta"
                value={formData.horaVolta}
                onChange={handleChange}
                className="p-2 border rounded-lg font-bold text-xs outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>
            <input
              name="distanciaVolta"
              placeholder="DISTÂNCIA VOLTA (KM)"
              type="tel"
              value={formData.distanciaVolta}
              onChange={handleChange}
              className="w-full p-2 border rounded-lg font-bold text-xs outline-none focus:ring-2 focus:ring-blue-200"
              onInput={(e) =>
                (e.currentTarget.value = e.currentTarget.value.replace(
                  /\D/g,
                  "",
                ))
              }
            />
          </div>
        </div>

        {/* FISCAL/ITINERARIO */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border border-gray-300 bg-gray-50 rounded-xl">
          <div className="md:col-span-2">
            <label className="text-[10px] font-black text-gray-500 uppercase">
              Itinerário (Somente vias)
            </label>
            <textarea
              name="itinerario"
              value={formData.itinerario}
              onChange={handleChange}
              placeholder="Ruas, Avenidas ou Rodovias..."
              className="w-full p-2 border rounded-lg font-bold text-xs outline-none focus:ring-2 focus:ring-gray-200"
              rows={2}
              maxLength={250}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 uppercase">
              Fiscal
            </label>
            <input
              name="numDocFiscal"
              value={formData.numDocFiscal}
              onChange={handleChange}
              placeholder="Nº DOC FISCAL"
              className="w-full p-2 border rounded-lg font-bold text-xs"
              type="tel"
              maxLength={12}
              onInput={(e) =>
                (e.currentTarget.value = e.currentTarget.value.replace(
                  /\D/g,
                  "",
                ))
              }
            />
            <input
              name="serieDocFiscal"
              value={formData.serieDocFiscal}
              onChange={handleChange}
              placeholder="SÉRIE DOC FISCAL"
              className="w-full p-2 border rounded-lg font-bold text-xs"
              maxLength={12}
            />
          </div>
        </div>

        <div className="flex justify-between items-center pt-2">
          <label className="flex items-center gap-2 p-2 bg-gray-100 rounded-lg cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 accent-blue-600"
              disabled
              checked
            />
            <span className="text-[10px] font-black text-gray-600 uppercase">
              Condutor Identificação Crachá Delegatário
            </span>
          </label>
          <button className="flex items-center gap-2 text-gray-400 hover:text-gray-600 transition-all">
            <span className="text-[10px] font-black uppercase">Histórico</span>
            <LuHistory size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
