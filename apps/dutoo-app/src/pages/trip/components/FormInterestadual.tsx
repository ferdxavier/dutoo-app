import type {
  ANTTRequest,
  EstadoIBGE,
  MunicipioIBGE,
  TipoContratante,
} from "@dutoo/core";
import React, { useEffect, useState } from "react";
import { LuLoader, LuSearch, LuX } from "react-icons/lu";
import { MotoristaItem } from "./MotoristaItem";
import { VeiculoInput } from "./VeiculoInput";

interface Props {
  user: { razao: string; cnpj: string };
  response?: { numSolicitacao: string };
}

interface MotivoViagem {
  id: number;
  description: string;
}

const MOTIVO_VIAGEM: MotivoViagem[] = [
  {
    id: 1,
    description: "Turismo",
  },
  {
    id: 2,
    description: "NegÃ³cios",
  },
  {
    id: 3,
    description: "Evento",
  },
  {
    id: 4,
    description: "Religioso",
  },
  {
    id: 5,
    description: "Outros",
  },
];

export function FormInterestadual({ user, response }: Props) {
  const [formData, setFormData] = useState<Partial<ANTTRequest>>({
    tipoContratante: "Pessoa Juridica",
    isEquipe: false,
    paisOrigem: "BRASIL",
  });

  const [estados, setEstados] = useState<EstadoIBGE[]>([]);

  // Estados para Municípios de Origem
  const [municipiosOrigem, setMunicipiosOrigem] = useState<MunicipioIBGE[]>([]);
  const [filtroOrigem, setFiltroOrigem] = useState("");
  const [showOrigem, setShowOrigem] = useState(false);
  const [loadingMunOrigem, setLoadingMunOrigem] = useState(false);

  // Estados para Municípios de Retorno
  const [municipiosRetorno, setMunicipiosRetorno] = useState<MunicipioIBGE[]>(
    [],
  );
  const [filtroRetorno, setFiltroRetorno] = useState("");
  const [showRetorno, setShowRetorno] = useState(false);
  const [loadingMunRetorno, setLoadingMunRetorno] = useState(false);

  // 1. Carregar Estados
  useEffect(() => {
    const controller = new AbortController();
    fetch(
      "https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome",
      { signal: controller.signal },
    )
      .then((res) => res.json())
      .then((data) => setEstados(data))
      .catch((err) => err.name !== "AbortError" && console.error(err));
    return () => controller.abort();
  }, []);

  // 2. Carregar Municípios Origem
  useEffect(() => {
    if (!formData.ufOrigem) {
      setMunicipiosOrigem([]);
      setFiltroOrigem("");
      return;
    }
    const controller = new AbortController();
    const estado = estados.find((e) => e.sigla === formData.ufOrigem);
    if (estado) {
      setLoadingMunOrigem(true);
      fetch(
        `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${estado.id}/municipios?orderBy=nome`,
        { signal: controller.signal },
      )
        .then((res) => res.json())
        .then((data) => {
          setMunicipiosOrigem(data);
          setLoadingMunOrigem(false);
        })
        .catch(() => setLoadingMunOrigem(false));
    }
    return () => controller.abort();
  }, [formData.ufOrigem, estados]);

  // 3. Carregar Municípios Retorno
  useEffect(() => {
    if (!formData.ufRetorno) {
      setMunicipiosRetorno([]);
      setFiltroRetorno("");
      return;
    }
    const controller = new AbortController();
    const estado = estados.find((e) => e.sigla === formData.ufRetorno);
    if (estado) {
      setLoadingMunRetorno(true);
      fetch(
        `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${estado.id}/municipios?orderBy=nome`,
        { signal: controller.signal },
      )
        .then((res) => res.json())
        .then((data) => {
          setMunicipiosRetorno(data);
          setLoadingMunRetorno(false);
        })
        .catch(() => setLoadingMunRetorno(false));
    }
    return () => controller.abort();
  }, [formData.ufRetorno, estados]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTipoPessoa = (tipo: TipoContratante) => {
    setFormData((prev) => ({
      ...prev,
      tipoContratante: tipo,
      documentoContratante: "",
    }));
  };

  // Filtragem em tempo real
  const municipiosFiltradosOrigem = municipiosOrigem.filter((m) =>
    m.nome.toLowerCase().includes(filtroOrigem.toLowerCase()),
  );

  const municipiosFiltradosRetorno = municipiosRetorno.filter((m) =>
    m.nome.toLowerCase().includes(filtroRetorno.toLowerCase()),
  );

  const docConfig = (() => {
    switch (formData.tipoContratante) {
      case "Pessoa Juridica":
        return { placeholder: "CNPJ (14 dígitos)", maxLength: 14 };
      case "Pessoa fisica":
        return { placeholder: "CPF (11 dígitos)", maxLength: 11 };
      case "Estrangeiro":
        return { placeholder: "PASSAPORTE", maxLength: 20 };
      default:
        return { placeholder: "DOCUMENTO", maxLength: 20 };
    }
  })();

  return (
    <div className="p-6 space-y-6 bg-white rounded-b-2xl border-x border-b border-gray-100 shadow-sm">
      {/* HEADER RESPONSE */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-emerald-900 rounded-xl border border-emerald-800 shadow-inner">
        <div className="flex flex-col">
          <label className="text-[9px] font-black text-emerald-400 uppercase">
            Nome/Razão Social
          </label>
          <p className="text-xs font-bold text-white uppercase truncate">
            {user?.razao}
          </p>
        </div>
        <div className="flex flex-col">
          <label className="text-[9px] font-black text-emerald-400 uppercase">
            CPF/CNPJ
          </label>
          <p className="text-xs text-white font-bold uppercase">{user?.cnpj}</p>
        </div>
        <div className="flex flex-col border-l border-emerald-700/50 pl-4">
          <label className="text-[9px] font-black text-emerald-400 uppercase">
            Número ANTT
          </label>
          <span className="text-xs font-mono font-bold text-emerald-100 italic">
            {response?.numSolicitacao || "AGUARDANDO GERAÇÃO"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* COLUNA ESQUERDA: FISCAL */}
        <div className="space-y-4 p-4 bg-gray-50 rounded-2xl border border-gray-200">
          <h3 className="text-[11px] font-black text-gray-400 uppercase italic">
            Dados Contratante e Fiscal
          </h3>
          <VeiculoInput
            // CORREÇÃO: Ambos agora usam 'placa' para o valor ser refletido no input
            value={formData.placa || ""}
            onSelect={(placa) => setFormData((p) => ({ ...p, placa }))}
            onClear={() => setFormData((p) => ({ ...p, placa: "" }))}
            labelInput={null}
          />
          <input
            name="nomeContratante"
            value={formData.nomeContratante || ""}
            onChange={handleChange}
            placeholder="NOME DO CONTRATANTE"
            maxLength={45}
            className="w-full p-2 border rounded-lg font-bold text-xs bg-white"
          />

          <div className="flex gap-4 p-2 bg-white rounded-lg border border-gray-100 justify-between">
            {(
              [
                "Pessoa Juridica",
                "Pessoa fisica",
                "Estrangeiro",
              ] as TipoContratante[]
            ).map((opt) => (
              <label
                key={opt}
                className="flex items-center gap-1.5 text-[9px] font-black text-gray-500 cursor-pointer"
              >
                <input
                  type="radio"
                  checked={formData.tipoContratante === opt}
                  onChange={() => handleTipoPessoa(opt)}
                  className="w-3 h-3 text-emerald-600"
                />
                {opt.toUpperCase()}
              </label>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              name="documentoContratante"
              value={formData.documentoContratante || ""}
              onChange={handleChange}
              placeholder={docConfig.placeholder}
              maxLength={docConfig.maxLength}
              className="p-2 border rounded-lg font-bold text-xs bg-white"
              onFocus={(e) => e.currentTarget.select()}
              onInput={(e) => {
                if (docConfig.placeholder !== "PASSAPORTE") {
                  e.currentTarget.value = e.currentTarget.value.replace(
                    /\D/g,
                    "",
                  );
                }
              }}
            />
            <input
              name="valorNf"
              value={formData.valorNf || ""}
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => {
                // 1. Remove tudo que não é número
                let value = e.target.value.replace(/\D/g, "");

                // 2. Transforma em centavos e formata (ex: 100006 -> 1.000,06)
                value = (Number(value) / 100).toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                });

                // 3. Atualiza o estado com a string formatada PT-BR
                setFormData((prev) => ({ ...prev, valorNf: value }));
              }}
              placeholder="VALOR DA NF R$"
              className="p-2 border rounded-lg font-bold text-xs bg-white focus:ring-2 focus:ring-emerald-200 outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <input
              name="numNf"
              value={formData.numNf || ""}
              onChange={handleChange}
              placeholder="Nº NF"
              className="p-2 border rounded-lg font-bold text-xs bg-white"
              maxLength={12}
              onFocus={(e) => e.currentTarget.select()}
              onInput={(e) => {
                e.currentTarget.value = e.currentTarget.value.replace(
                  /\D/g,
                  "",
                );
              }}
            />
            <input
              name="serieNf"
              value={formData.serieNf || ""}
              onChange={handleChange}
              placeholder="SÉRIE"
              className="p-2 border rounded-lg font-bold text-xs bg-white"
              maxLength={12}
            />
            <select
              name="ufNf"
              value={formData.ufNf || ""}
              onChange={handleChange}
              className="p-2 border rounded-lg font-bold text-[10px] bg-white"
            >
              <option value="">UF NF</option>
              {estados.map((uf) => (
                <option key={uf.id} value={uf.sigla}>
                  {uf.sigla}
                </option>
              ))}
            </select>
          </div>
          <div className="relative flex items-center">
            {" "}
            {/* Flex centraliza verticalmente sem borrar */}
            <input
              type="date"
              value={
                formData.dataEmissaoNf
                  ? formData.dataEmissaoNf.split("/").reverse().join("-")
                  : ""
              }
              onChange={(e) => {
                const val = e.target.value;
                if (!val) return;
                const [year, month, day] = val.split("-");
                setFormData((prev) => ({
                  ...prev,
                  dataEmissaoNf: `${day}/${month}/${year}`,
                }));
              }}
              className="w-full p-2 border rounded-lg font-bold text-xs bg-white uppercase outline-none focus:ring-2 focus:ring-emerald-200 min-h-9.5"
            />
          </div>
        </div>

        {/* COLUNA DIREITA: VIAGEM */}
        <div className="space-y-4">
          <div className="p-4 bg-white border-2 border-dashed border-gray-200 rounded-2xl space-y-3">
            <h4 className="text-[11px] font-black text-gray-400 uppercase italic">
              Início da Viagem
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {/* CAMPO DE DATA DA VIAGEM */}
              <div className="relative flex items-center">
                <input
                  type="date"
                  name="dataViagem"
                  // Bloqueia datas passadas no calendário nativo
                  min={new Date().toISOString().split("T")[0]}
                  value={
                    formData.dataViagem
                      ? formData.dataViagem.split("/").reverse().join("-")
                      : ""
                  }
                  onChange={(e) => {
                    const val = e.target.value; // YYYY-MM-DD
                    if (!val) return;

                    const [year, month, day] = val.split("-");
                    const dataBR = `${day}/${month}/${year}`;

                    setFormData((prev) => ({ ...prev, dataViagem: dataBR }));
                  }}
                  className="w-full p-2 border rounded-lg font-bold text-xs bg-white uppercase outline-none focus:ring-2 focus:ring-emerald-200 min-h-9.5"
                />
              </div>

              {/* CAMPO DE HORA DA VIAGEM */}
              <div className="relative flex items-center">
                <input
                  type="time"
                  name="horaViagem"
                  value={formData.horaViagem || ""}
                  onChange={(e) => {
                    const selectedTime = e.target.value;
                    const now = new Date();
                    const todayStr = `${now.getDate().toString().padStart(2, "0")}/${(now.getMonth() + 1).toString().padStart(2, "0")}/${now.getFullYear()}`;

                    // Se a data selecionada for hoje, valida se a hora é superior à atual
                    if (formData.dataViagem === todayStr) {
                      const currentHour = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
                      if (selectedTime < currentHour) {
                        alert(
                          "A hora não pode ser inferior à hora atual para viagens hoje.",
                        );
                        return;
                      }
                    }

                    setFormData((prev) => ({
                      ...prev,
                      horaViagem: selectedTime,
                    }));
                  }}
                  className="w-full p-2 border rounded-lg font-bold text-xs bg-white uppercase outline-none focus:ring-2 focus:ring-emerald-200 min-h-9.5"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                name="paisOrigem"
                className="p-2 border rounded-lg font-bold text-xs bg-gray-50"
              >
                <option>BRASIL</option>
              </select>
              <select
                name="ufOrigem"
                value={formData.ufOrigem || ""}
                onChange={handleChange}
                className="p-2 border rounded-lg font-bold text-xs bg-gray-50"
              >
                <option value="">UF</option>
                {estados.map((uf) => (
                  <option key={uf.id} value={uf.sigla}>
                    {uf.sigla}
                  </option>
                ))}
              </select>
            </div>

            {/* AUTOCOMPLETE MUNICÍPIO ORIGEM */}
            <div className="relative">
              <div className="relative flex items-center">
                <input
                  type="text"
                  placeholder={
                    loadingMunOrigem ? "CARREGANDO..." : "DIGITE O MUNICÍPIO"
                  }
                  value={formData.municipioOrigem || filtroOrigem}
                  onChange={(e) => {
                    setFiltroOrigem(e.target.value);
                    setFormData((p) => ({ ...p, municipioOrigem: "" }));
                    setShowOrigem(true);
                  }}
                  onFocus={() => setShowOrigem(true)}
                  disabled={!formData.ufOrigem || loadingMunOrigem}
                  className="w-full p-2 pr-16 border rounded-lg font-bold text-xs uppercase outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                <div className="absolute right-2 flex items-center justify-end gap-1 w-10">
                  {(filtroOrigem || formData.municipioOrigem) && (
                    <button
                      onClick={() => {
                        setFiltroOrigem("");
                        setFormData((p) => ({ ...p, municipioOrigem: "" }));
                      }}
                      className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <LuX size={14} />
                    </button>
                  )}
                  <div className="w-5 flex justify-center">
                    {loadingMunOrigem ? (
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

              {showOrigem && municipiosFiltradosOrigem.length > 0 && (
                <ul className="absolute z-50 w-full mt-1 max-h-48 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-xl py-1">
                  {municipiosFiltradosOrigem.map((m) => (
                    <li
                      key={m.id}
                      onClick={() => {
                        setFormData((p) => ({ ...p, municipioOrigem: m.nome }));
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

            <input
              name="logradouroOrigem"
              value={formData.logradouroOrigem || ""}
              onChange={handleChange}
              placeholder="LOGRADOURO"
              className="w-full p-2 border rounded-lg font-bold text-xs"
              maxLength={50}
            />
          </div>

          {/* MOTORISTAS */}
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-3">
            <div className="flex gap-4 justify-center bg-white p-2 rounded-lg border border-gray-100">
              <label className="flex items-center gap-2 cursor-pointer text-[10px] font-black text-gray-600 uppercase">
                <input
                  type="radio"
                  checked={!formData.isEquipe}
                  onChange={() =>
                    setFormData((p) => ({ ...p, isEquipe: false }))
                  }
                  className="w-4 h-4 accent-emerald-600"
                />{" "}
                Simples
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-[10px] font-black text-gray-600 uppercase">
                <input
                  type="radio"
                  checked={formData.isEquipe}
                  onChange={() =>
                    setFormData((p) => ({ ...p, isEquipe: true }))
                  }
                  className="w-4 h-4 accent-emerald-600"
                />{" "}
                Por Equipe
              </label>
            </div>

            {/* Loop para renderizar 1, 2 ou 3 motoristas conforme isEquipe */}
            {[1, 2, 3].map((num) => {
              if (num > 1 && !formData.isEquipe) return null;

              const fieldName = `motorista${num}` as keyof ANTTRequest;

              // Resolve o erro de tipagem: garante que o value seja sempre string
              const valorAtual =
                typeof formData[fieldName] === "string"
                  ? (formData[fieldName] as string)
                  : "";

              return (
                <MotoristaItem
                  key={num}
                  num={num}
                  value={valorAtual}
                  onSelect={(nome) =>
                    setFormData((p) => ({ ...p, [fieldName]: nome }))
                  }
                  onClear={() =>
                    setFormData((p) => ({ ...p, [fieldName]: "" }))
                  }
                />
              );
            })}
          </div>
        </div>
      </div>
      {/* RODAPÉ: RETORNO */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-orange-50/50 rounded-2xl border border-orange-100">
        <div className="space-y-3">
          <h3 className="text-[11px] font-black text-gray-400 uppercase italic">
            Outras informações
          </h3>
          <select
            name="motivoViagem"
            value={formData.motivoViagem || ""}
            onChange={handleChange}
            className="w-full p-2 border rounded-lg font-bold text-xs bg-white"
          >
            <option value="">MOTIVO DA VIAGEM</option>
            {MOTIVO_VIAGEM.map((item) => (
              <option key={item.id} value={item.description}>
                {item.description}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              name="qtdPessoas"
              value={formData.qtdPessoas || ""}
              onChange={handleChange}
              onFocus={(e) => e.currentTarget.select()}
              onInput={(e) => {
                e.currentTarget.value = e.currentTarget.value.replace(
                  /\D/g,
                  "",
                );
              }}
              placeholder="PESSOAS"
              type="tel"
              className="p-2 border rounded-lg font-bold text-xs bg-white focus:ring-2 focus:ring-orange-200 outline-none"
            />
            <input
              name="kmTotal"
              value={formData.kmTotal || ""}
              onChange={handleChange}
              onFocus={(e) => e.currentTarget.select()}
              onInput={(e) => {
                e.currentTarget.value = e.currentTarget.value.replace(
                  /\D/g,
                  "",
                );
              }}
              placeholder="KM TOTAL"
              type="tel"
              className="p-2 border rounded-lg font-bold text-xs bg-white focus:ring-2 focus:ring-orange-200 outline-none"
            />
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-[11px] font-black text-orange-700 uppercase italic">
            Município mais distante (Retorno)
          </h3>
          <div className="grid grid-cols-3 gap-2">
            <select
              name="ufRetorno"
              value={formData.ufRetorno || ""}
              onChange={handleChange}
              className="p-2 border border-orange-200 rounded-lg font-bold text-xs bg-white uppercase"
            >
              <option value="">UF</option>
              {estados.map((uf) => (
                <option key={uf.id} value={uf.sigla}>
                  {uf.sigla}
                </option>
              ))}
            </select>

            {/* AUTOCOMPLETE MUNICÍPIO RETORNO */}
            <div className="relative col-span-2">
              <div className="relative flex items-center">
                <input
                  type="text"
                  placeholder={
                    loadingMunRetorno ? "..." : "MUNICÍPIO DE RETORNO"
                  }
                  value={formData.municipioRetorno || filtroRetorno}
                  onChange={(e) => {
                    setFiltroRetorno(e.target.value);
                    setFormData((p) => ({ ...p, municipioRetorno: "" }));
                    setShowRetorno(true);
                  }}
                  onFocus={() => setShowRetorno(true)}
                  disabled={!formData.ufRetorno || loadingMunRetorno}
                  className="w-full p-2 pr-12 border border-orange-200 rounded-lg font-bold text-xs uppercase outline-none focus:ring-2 focus:ring-orange-500/20"
                />
                <div className="absolute right-2 flex gap-1">
                  {(filtroRetorno || formData.municipioRetorno) && (
                    <button
                      onClick={() => {
                        setFiltroRetorno("");
                        setFormData((p) => ({ ...p, municipioRetorno: "" }));
                      }}
                      className="text-orange-400 hover:text-red-500"
                    >
                      <LuX size={14} />
                    </button>
                  )}
                  {loadingMunRetorno ? (
                    <LuLoader
                      className="animate-spin text-orange-400"
                      size={14}
                    />
                  ) : (
                    <LuSearch className="text-orange-400" size={14} />
                  )}
                </div>
              </div>

              {showRetorno && municipiosFiltradosRetorno.length > 0 && (
                <ul className="absolute z-50 w-full mt-1 max-h-48 overflow-y-auto bg-white border border-orange-100 rounded-lg shadow-xl py-1">
                  {municipiosFiltradosRetorno.map((m) => (
                    <li
                      key={m.id}
                      onClick={() => {
                        setFormData((p) => ({
                          ...p,
                          municipioRetorno: m.nome,
                        }));
                        setFiltroRetorno(m.nome);
                        setShowRetorno(false);
                      }}
                      className="px-3 py-2 text-[10px] font-bold hover:bg-orange-50 cursor-pointer uppercase border-b border-gray-50 last:border-0"
                    >
                      {m.nome}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
