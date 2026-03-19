import "jspdf-autotable"; // <--- IMPORTANTE: Adicione esta linha
import L from "leaflet";
import { useCallback, useEffect, useState } from "react";

import { PASSENGER_BY_CITY_PROMPT, type BusTrip } from "@dutoo/core";
import "leaflet/dist/leaflet.css";
import toast from "react-hot-toast";
import { LuSlidersHorizontal } from "react-icons/lu";
import { MicrosoftCopilot } from "../../components/iconsAI/Copilot";
import { GoogleGemini } from "../../components/iconsAI/Gemini";
import { GPTAI } from "../../components/iconsAI/GPT";
import { MetaAI } from "../../components/iconsAI/Meta";
import { useSidebarContext } from "../../components/SidebarLayout/SidebarLayout";
import { useAuth } from "../../contexts/AuthContext";
import { CardResume } from "./components/CardResume";
import { LoadPassengerModal } from "./components/LoadPassengerModal";
import { MapContainerDutoo } from "./components/MapContainerDutoo";
import { MenuHamburguer } from "./components/MenuHamburguer";
import { SiderBarInput } from "./components/SiderBarInput";

export const IA_OPTIONS = [
  { icon: GoogleGemini, url: "https://gemini.google.com" },
  { icon: GPTAI, url: "https://chatgpt.com" },
  { icon: MicrosoftCopilot, url: "https://copilot.microsoft.com" },
  { icon: MetaAI, url: "https://www.meta.ai" },
];

/**
 * Uma viagem: 
	tipo: "ida" | "ida-volta-fechado" | "ida-volta-espelhado"
	pontos/parados
	  lat: number;
	  lng: number;
	  id: string;
	  nome: string;
	  isVolta?: boolean;
	  previsao?: string;
	  previsaoRetorno?: string;
	  kmAcumulado?: number;
	  kmTrecho?: number;
	  tempoDirecaoIda?: string;
	  tempoDirecaoVolta?: string;
	  numPassageirosIda?: number;

 */

export interface MapaImagemConfig {
  veiculosSelecionados: number[];
  mostrarMapa: boolean;
  mostrarListaPassageiros: boolean;
  exibirCabecalho: boolean;
}
export interface Waypoint {
  lat: number;
  lng: number;
  id: string;
  nome: string;
  isVolta?: boolean;
  previsao?: string;
  previsaoRetorno?: string;
  kmAcumulado?: number;
  kmTrecho?: number;
  tempoDirecao?: string;
  numPassageiros?: number;
  vehicleIndex?: number;
}

const DefaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

export const VELOCIDADE = {
  onibus: 65,
  passeio: 90,
};

//export const SEDE_BRAND_AJSLDFAJLK = ";;;;;;;TURMALINA;MG";

export default function AppLogistica() {
  const { user } = useAuth(); // Pega os dados da empresa (CNPJ, Razão, etc)
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const [pontoFoco, setPontoFoco] = useState<[number, number] | undefined>();
  const [pontoZoom, setPontoZoom] = useState<
    { lat: number; lng: number; zoom: number } | undefined
  >();

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const [dadosEmpresaCSV, setDadosEmpresaCSV] = useState(";;;;;;;CIDADE;UF");

  // Exemplo de trigger quando o componente monta ou o usuário loga
  useEffect(() => {
    if (user?.cnpj) {
      const apenasNumeros = user.cnpj.replace(/\D/g, "");
      buscarDadosEmpresaAtual(apenasNumeros);
    }
  }, [user?.cnpj]);

  const buscarDadosEmpresaAtual = async (cnpjLimpo: string) => {
    if (!cnpjLimpo || cnpjLimpo.length !== 14) {
      console.error(`[CNPJ] Valor inválido enviado: ${cnpjLimpo}`);
      return;
    }

    console.group(`🔍 Buscando Empresa: ${cnpjLimpo}`);

    const formatarLocalidade = (municipio?: string, uf?: string) => {
      const cidade = municipio?.toUpperCase() || "CIDADE";
      const estado = uf?.toUpperCase() || "UF";
      const resultado = `;;;;;;;${cidade};${estado}`;
      //console.log(`[FORMAT] Saída gerada: ${resultado}`);
      return resultado;
    };

    try {
      // --- TENTATIVA 1: BrasilAPI ---
      //console.log("[API] Iniciando chamada: BrasilAPI...");

      const res = await fetch(
        `https://brasilapi.com.br/api/cnpj/v1/${cnpjLimpo}`,
      );

      if (res.ok) {
        const record = await res.json();
        //console.log(          `[API] ✅ BrasilAPI respondeu em ${(endBrasil - startBrasil).toFixed(0)}ms`,        );
        //console.log(`[DATA] Localidade: ${record.municipio}/${record.uf}`);
        setDadosEmpresaCSV(formatarLocalidade(record.municipio, record.uf));
        console.groupEnd();
        return;
      }

      console.warn(
        `[API] ⚠️ BrasilAPI falhou (Status: ${res.status}). Partindo para Fallback...`,
      );

      // --- TENTATIVA 2 (FALLBACK): ReceitaWS ---
      //console.log("[API] Iniciando chamada: ReceitaWS...");
      const resFallback = await fetch(
        `https://receitaws.com.br/v1/cnpj/${cnpjLimpo}`,
      );

      if (resFallback.ok) {
        const recordFallback = await resFallback.json();

        if (recordFallback.status !== "ERROR") {
          //console.log(            `[API] ✅ ReceitaWS respondeu em ${(endReceita - startReceita).toFixed(0)}ms`,          );
          //console.log(            `[DATA] Localidade: ${recordFallback.municipio}/${recordFallback.uf}`,          );
          setDadosEmpresaCSV(
            formatarLocalidade(recordFallback.municipio, recordFallback.uf),
          );
          console.groupEnd();
          return;
        } else {
          console.error(
            "[API] ❌ ReceitaWS retornou erro no JSON:",
            recordFallback.message,
          );
        }
      } else {
        console.error(
          `[API] ❌ ReceitaWS falhou com status: ${resFallback.status}`,
        );
      }

      throw new Error("CNPJ não localizado em nenhum dos serviços integrados.");
    } catch (err: any) {
      console.error(`[FATAL] Erro na cadeia de busca: ${err.message}`);
      setDadosEmpresaCSV(`;;;;;;;CIDADE;UF`);
    } finally {
      console.groupEnd();
    }
  };

  const { isCollapsed, isMobileOpen } = useSidebarContext();
  const [trechoAtivo, setTrechoAtivo] = useState<
    [[number, number], [number, number]] | null
  >(null);

  // 3. Calcule a largura real da sidebar na tela:
  // Se for mobile, ela não ocupa espaço no fluxo (0px)
  // Se for desktop e estiver fechada (collapsed), ocupa 80px (lg:w-20)
  // Se for desktop e estiver aberta, ocupa 256px (lg:w-64)
  const sidebarWidth =
    isMobileOpen || isMobile ? "10px" : isCollapsed ? "124px" : "300px";
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputCidades, setInputCidades] = useState("");
  const [inputIA, setInputIA] = useState("");
  const [waypoints, setWaypoints] = useState<Waypoint[]>([]);
  const [rotaPolilinha, setRotaPolilinha] = useState<[number, number][]>([]);
  const [totalKm, setTotalKm] = useState(0);
  const [loading, setLoading] = useState(false);
  const [veiculo, setVeiculo] = useState<"onibus" | "passeio">("onibus");
  const [tipoViagem, setTipoViagem] = useState<"ida" | "ida-volta">(
    "ida-volta",
  );
  const [retornoDireto, setRetornoDireto] = useState(true); // RESTAURADO
  const getBrasiliaISO = () => {
    const agora = new Date();
    // Ajusta para o fuso -3 horas
    const brasiliaTime = new Date(agora.getTime() - 3 * 60 * 60 * 1000);
    return brasiliaTime.toISOString().slice(0, 16);
  };
  // Adicione este estado para controlar os limites da rota
  const [bounds, setBounds] = useState<L.LatLngBoundsExpression | null>(null);
  const [rotaHovered, setRotaHovered] = useState<Waypoint[] | null>(null);
  // Dentro do AppLogistica
  const [veiculoAtivo, setVeiculoAtivo] = useState<number | "TODOS">("TODOS");

  // Cache para armazenar os resultados do OSRM de cada ônibus
  const [cacheRotas, setCacheRotas] = useState<
    Record<
      number | string,
      {
        polyline: [number, number][];
        km: number;
        hash: string;
      }
    >
  >({});

  const focarNoPonto = useCallback((lat: number, lng: number) => {
    // Cancela qualquer zoom anterior para não dar conflito
    setPontoZoom(undefined);

    setPontoFoco([lat, lng]);

    // Mantemos o foco (bloqueio de câmera) por 6 segundos
    // para dar tempo do usuário interagir sem o mapa centralizar sozinho
    setTimeout(() => {
      setPontoFoco((prev) => {
        // Só limpa se o ponto ainda for o mesmo (evita bugs de cliques rápidos)
        if (prev?.[0] === lat && prev?.[1] === lng) return undefined;
        return prev;
      });
    }, 6000);
  }, []);

  const focarNoPontoToZoom = useCallback((lat: number, lng: number) => {
    // Cancela o foco estático para priorizar o movimento
    setPontoFoco(undefined);

    setPontoZoom({ lat, lng, zoom: 14 });

    // O FlyTo leva 1.5s. Deixamos o estado ativo por 4s para garantir estabilidade
    setTimeout(() => {
      setPontoZoom((prev) => {
        if (prev?.lat === lat && prev?.lng === lng) return undefined;
        return prev;
      });
    }, 4000);
  }, []);

  // No seu componente AppLogistica:
  const [dataPartida, setDataPartida] = useState(getBrasiliaISO());

  const handleCopyPrompt = () => {
    const textToCopy = PASSENGER_BY_CITY_PROMPT;

    // Criamos um elemento de texto fora da tela
    const textArea = document.createElement("textarea");
    textArea.value = textToCopy;

    // Garante que o elemento não seja visível mas esteja no DOM
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    textArea.style.top = "0";
    document.body.appendChild(textArea);

    // Seleciona e copia
    textArea.focus();
    textArea.select();

    try {
      const successful = document.execCommand("copy");
      if (successful) {
        toast.success("Instruções copiadas!");
      } else {
        alert("Falha ao copiar. Tente selecionar manualmente.");
      }
    } catch (err) {
      console.error("Erro ao copiar:", err);
    }

    // Remove o lixo do DOM
    document.body.removeChild(textArea);
  };

  const handleOpenAI = (url: string) => window.open(url, "_blank");

  const extrairPassageirosPorCidade = (csv: string) => {
    const linhas = csv.split("\n").filter((l) => l.includes(";"));
    const mapa = new Map<string, any[]>();

    // Função interna para normalizar nomes de cidades (remove acentos e espaços)
    const normalizar = (texto: string) =>
      texto
        .toUpperCase()
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace("ITATITA", "ITATIRA"); // Correção de redundância específica detectada nos logs

    linhas.forEach((linha) => {
      const partes = linha.split(";").map((p) => p.trim());

      // Validamos se a linha não é apenas de estrutura (;;;) e tem colunas suficientes
      if (partes.length >= 7 && !linha.startsWith(";;;")) {
        const nome = partes[0];

        // Capturamos Cidade e UF das últimas posições conforme seu padrão
        const cidadeBruta = partes[partes.length - 2] || "";
        const ufBruta = partes[partes.length - 1] || "";

        const cidade = normalizar(cidadeBruta);
        const uf = ufBruta.toUpperCase();
        const chave = `${cidade}_${uf}`;

        // Evita inserir linhas onde o nome é igual à cidade ou está vazio
        if (nome && nome.toUpperCase() !== cidade) {
          const lista = mapa.get(chave) || [];
          lista.push({
            nome: partes[0],
            documento: partes[1],
            tipoDoc: partes[2],
            orgao: partes[3],
            categoria: partes[4],
            colo: partes[5],
          });
          mapa.set(chave, lista);
        }
      }
    });

    return mapa;
  };

  const atualizarPassageirosIA = () => {
    if (!inputIA.trim()) return;

    const linhasIA = inputIA.split("\n").filter((l) => l.includes(";"));

    // Criamos uma cópia limpa para trabalhar
    let novosWaypoints = [...waypoints];
    let cidadesAfetadas = new Set();

    const normalizar = (txt: string) =>
      txt
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .toUpperCase();

    linhasIA.forEach((linha) => {
      const partes = linha.split(";");
      if (partes.length < 3) return;

      const cidadeIA = normalizar(partes[0]);
      const qtd = parseInt(partes[partes.length - 1]) || 0;

      // Em vez de findIndex (que só pega o primeiro),
      // usamos map para percorrer TODO o array e atualizar onde der match
      novosWaypoints = novosWaypoints.map((wp) => {
        const nomeWP = normalizar(wp.nome);

        const isMatch =
          nomeWP === cidadeIA ||
          nomeWP.includes(cidadeIA) ||
          cidadeIA.includes(nomeWP);

        if (isMatch) {
          cidadesAfetadas.add(cidadeIA);
          return { ...wp, numPassageiros: qtd };
        }
        return wp;
      });
    });

    setWaypoints(novosWaypoints);
    setIsModalOpen(false);
    setInputIA("");

    if (cidadesAfetadas.size > 0) {
      // Criamos um mapa temporário para garantir que cada CIDADE só some seus passageiros UMA VEZ
      const totaisPorCidade = new Map();

      novosWaypoints.forEach((wp) => {
        const nomeNormalizado = wp.nome.toUpperCase().trim();
        // Só guardamos o valor se for a primeira vez que vemos essa cidade
        if (!totaisPorCidade.has(nomeNormalizado)) {
          totaisPorCidade.set(nomeNormalizado, wp.numPassageiros || 0);
        }
      });

      // Agora somamos os valores únicos do Map
      const totalPassageirosGeral = Array.from(totaisPorCidade.values()).reduce(
        (acc, qtd) => acc + qtd,
        0,
      );

      toast.success(
        `${cidadesAfetadas.size} cidades sincronizadas com ${totalPassageirosGeral} passageiros!`,
      );
    }
  };

  // Lógica de Rota com RETORNO DIRETO RESTAURADA

  const formatarTempo = (minutosTotal: number) => {
    if (!minutosTotal || minutosTotal === 0) return "0 m";
    if (minutosTotal < 60) return `${minutosTotal} m`;
    const horas = Math.floor(minutosTotal / 60);
    const minRestantes = minutosTotal % 60;
    return minRestantes > 0 ? `${horas}h ${minRestantes}m` : `${horas}h`;
  };

  const calcularResumoTotal = () => {
    if (waypoints.length < 2) return null;

    const origem = waypoints[0].nome;
    const destino = waypoints[waypoints.length - 1].nome;

    // Cálculo de tempo baseado na velocidade média já usada no seu código
    const velMedia =
      veiculo === "onibus" ? VELOCIDADE.onibus : VELOCIDADE.passeio;
    const minutosTotais = Math.floor((totalKm / velMedia) * 60);

    // Se for ônibus, você já adiciona 15min por parada no cálculo da rota,
    // vamos refletir isso no total para ser honesto com o motorista
    const descansoExtra =
      veiculo === "onibus" ? (waypoints.length - 1) * 15 : 0;

    return {
      origem,
      destino,
      tempoFormatado: formatarTempo(minutosTotais + descansoExtra),
    };
  };

  /**
   * Atualiza o índice do veículo de um waypoint específico.
   * @param id ID do waypoint (cidade)
   * @param index Novo número do veículo (ex: 1, 2, 3...)
   */
  /* const atualizarVeiculoDoWP = useCallback((id: string, index: number) => {
    setWaypoints((prev) =>
      prev.map((wp) => (wp.id === id ? { ...wp, vehicleIndex: index } : wp)),
    );

    toast.success(`Ponto movido para o Veículo ${index}`);
  }, []);*/

  const resumo = calcularResumoTotal();

  const calcularRotaLinear = useCallback(
    async (pontosOriginais: Waypoint[]) => {
      if (pontosOriginais.length < 1) {
        setRotaPolilinha([]);
        setTotalKm(0);
        setWaypoints([]);
        return;
      }

      // 1. OBTER DADOS DA SEDE DO CSV (CIDADE E UF)
      const partesSede = dadosEmpresaCSV.split(";").filter(Boolean);
      const ufSede = partesSede[partesSede.length - 1];
      const cidadeSede = partesSede[partesSede.length - 2];
      const nomeSede = `${cidadeSede} - ${ufSede}`;

      // Validação inicial para evitar chamadas inúteis
      if (!cidadeSede || cidadeSede === "CIDADE") {
        toast.error("Cidade da sede não identificada. Verifique o CNPJ.");
        return;
      }

      let SEDE_COORDS = { lat: 0, lng: 0 };

      // 2. BUSCA DINÂMICA DE COORDENADAS DA SEDE (NOMINATIM)
      try {
        const paramsSede = new URLSearchParams({
          format: "json",
          city: cidadeSede,
          state: ufSede,
          country: "Brasil",
          limit: "1",
        });

        const resSede = await fetch(
          `https://nominatim.openstreetmap.org/search?${paramsSede.toString()}`,
        );
        const dataSede = await resSede.json();

        if (!dataSede || dataSede.length === 0) {
          toast.error(`Localização da sede não encontrada: ${nomeSede}`);
          return; // Para a execução se não achar a sede real
        }

        SEDE_COORDS = {
          lat: parseFloat(dataSede[0].lat),
          lng: parseFloat(dataSede[0].lon),
        };
      } catch (err) {
        console.error("Erro ao buscar sede:", err);
        toast.error("Erro de conexão ao localizar a sede da empresa.");
        return;
      }

      // 3. ISOLAR O TRECHO COMERCIAL (Cidades inseridas pelo usuário)
      const apenasIdaReais = pontosOriginais.filter(
        (wp) =>
          !wp.id.includes("-volta-") &&
          !wp.id.includes("-retorno-direto") &&
          !wp.id.includes("GARAGEM") &&
          wp.id !== "destino-final-placeholder" &&
          wp.lat !== 0,
      );

      if (apenasIdaReais.length < 2) {
        setWaypoints([...apenasIdaReais]);
        setTotalKm(0);
        setRotaPolilinha([]);
        return;
      }

      let pontosParaCalcular = [...apenasIdaReais];

      // 4. LÓGICA DE RETORNO (Criação dinâmica do trecho de volta)
      if (tipoViagem === "ida-volta") {
        if (retornoDireto) {
          pontosParaCalcular = [...apenasIdaReais];
        } else {
          const trechoRetorno = [...apenasIdaReais]
            .reverse()
            .slice(1)
            .map((p) => ({
              ...p,
              lat: p.lat + 0.0001,
              lng: p.lng + 0.0001,
              id: `${p.id}-volta-${Math.random().toString(36).substr(2, 5)}`,
            }));
          pontosParaCalcular = [...apenasIdaReais, ...trechoRetorno];
        }
      }

      // 5. MONTAGEM DO ARRAY COMPLETO (Sede integrada apenas se não for "ida")
      const pontosCompletos =
        tipoViagem === "ida"
          ? [...pontosParaCalcular]
          : [
              { ...SEDE_COORDS, id: "GARAGEM_SAIDA", nome: nomeSede },
              ...pontosParaCalcular,
              { ...SEDE_COORDS, id: "GARAGEM_RETORNO", nome: nomeSede },
            ];

      try {
        const coordsString = pontosCompletos
          .map((p) => `${p.lng},${p.lat}`)
          .join(";");

        // 6. CHAMADA AO OSRM PARA ROTA E DISTÂNCIAS
        const res = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${coordsString}?overview=full&geometries=geojson`,
        );
        const data = await res.json();

        if (data.code === "Ok") {
          const route = data.routes[0];
          const legs = route.legs;
          const velMedia =
            veiculo === "onibus" ? VELOCIDADE.onibus : VELOCIDADE.passeio;

          let kmAcumuladoGlobal = 0;

          const itinerarioFinal = pontosCompletos.map((wp, i) => {
            const trechoKm = i === 0 ? 0 : legs[i - 1]?.distance / 1000 || 0;
            const indiceMarcoZero = tipoViagem === "ida" ? 0 : 1;

            // Lógica de Quilometragem Acumulada
            if (i === indiceMarcoZero) {
              kmAcumuladoGlobal = 0;
            } else {
              // Garagem de saída (índice 0 na ida-volta) fica com km negativo relativo ao início da viagem
              kmAcumuladoGlobal += i < indiceMarcoZero ? -trechoKm : trechoKm;
            }

            const isPontoDeVolta =
              wp.id.includes("-volta-") ||
              wp.id.includes("-retorno-direto") ||
              wp.id === "GARAGEM_RETORNO";

            const baseTempoMs = new Date(dataPartida).getTime();

            // Cálculo de Previsão de Horário
            let previsaoDate;
            if (wp.id === "GARAGEM_SAIDA") {
              const tempoParaChegarMs =
                (legs[0].distance / 1000 / velMedia) * 3600000;
              previsaoDate = new Date(baseTempoMs - tempoParaChegarMs);
            } else {
              previsaoDate = new Date(
                baseTempoMs + (kmAcumuladoGlobal / velMedia) * 3600000,
              );
            }

            const previsaoISO = previsaoDate.toISOString();

            // --- LÓGICA PARA O PONTO DE DESTINO COMERCIAL ---
            // O ponto de destino é o último elemento do array 'apenasIdaReais'
            const ultimoPontoComercialId =
              apenasIdaReais[apenasIdaReais.length - 1]?.id;
            const isDestinoComercial = wp.id === ultimoPontoComercialId;

            return {
              ...wp,
              vehicleIndex: 1,
              isVolta: isPontoDeVolta,
              kmTrecho: trechoKm,
              kmAcumulado: kmAcumuladoGlobal,
              previsao: previsaoISO,
              // Se for o destino, seta a previsaoRetorno igual a previsao inicial
              previsaoRetorno: isDestinoComercial
                ? previsaoISO
                : wp.previsaoRetorno,
            };
          });

          const coordinates = route.geometry.coordinates.map((c: any) => [
            c[1],
            c[0],
          ]);

          // 7. ATUALIZAÇÃO DO ESTADO GLOBAL
          setWaypoints(itinerarioFinal);
          setRotaPolilinha(coordinates);
          setTotalKm(route.distance / 1000);

          if (coordinates.length > 0) {
            const newBounds = L.latLngBounds(coordinates);
            setBounds(newBounds.pad(0.1));
          }
        }
      } catch (error) {
        console.error("Erro crítico na calcularRotaLinear:", error);
        toast.error("Erro ao recalcular rota definitiva.");
      }
    },
    [veiculo, dataPartida, tipoViagem, retornoDireto, dadosEmpresaCSV], // Adicionado dadosEmpresaCSV como dependência
  );

  const calcularRotaVeiculo = useCallback(
    async (
      listaParaCalcular: Waypoint[],
      vIndex: number | "TODOS",
      ignoreCache = false,
    ) => {
      // 1. Validação: Para uma rota (Ida + Volta), precisamos de pelo menos 2 pontos (Sede + Destino)
      if (listaParaCalcular.length < 2) return null;

      // 2. Filtramos apenas os pontos que PERTENCEM ao veículo atual ou TODOS.
      // IMPORTANTE: Mantemos GARAGEM e pontos -volta- que já vêm filtrados da UI.
      const pontosFiltrados = listaParaCalcular.filter((wp) => {
        if (vIndex === "TODOS") return true;
        // Mantém pontos técnicos (Garagem) e o Destino Final (que garantimos na filtragem da UI)
        const isTecnico =
          wp.id.includes("GARAGEM") ||
          wp.id === listaParaCalcular[listaParaCalcular.length - 2].id;
        return isTecnico || (wp.vehicleIndex || 1) === vIndex;
      });

      // 3. O HASH agora é baseado na lista completa para detectar mudanças na volta
      const rotaHash = `${vIndex}-${pontosFiltrados.map((p) => p.id).join("|")}`;

      if (!ignoreCache && cacheRotas[vIndex]?.hash === rotaHash) {
        return cacheRotas[vIndex];
      }

      // 4. MONTAGEM: Não injetamos SEDE_COORDS manualmente aqui, pois
      // a lista que vem da UI já deve conter a Garagem no início e no fim.
      const pontosCalculo = pontosFiltrados;

      try {
        const coordsString = pontosCalculo
          .map((p) => `${p.lng},${p.lat}`)
          .join(";");

        // Chamada ao OSRM
        const res = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${coordsString}?overview=full&geometries=geojson`,
        );
        const data = await res.json();

        if (data.code === "Ok") {
          const result = {
            polyline: data.routes[0].geometry.coordinates.map((c: any) => [
              c[1],
              c[0],
            ]),
            km: data.routes[0].distance / 1000,
            hash: rotaHash,
          };

          setCacheRotas((prev) => ({ ...prev, [vIndex]: result }));
          return result;
        }
      } catch (e) {
        console.error("Erro no cálculo OSRM:", e);
      }
      return null;
    },
    [cacheRotas],
  );

  const mudarVisaoVeiculo = async (v: number | "TODOS") => {
    setVeiculoAtivo(v);

    // Aqui, NUNCA chamamos setWaypoints.
    // Apenas calculamos a polilinha e o KM para o mapa refletir o filtro.
    const resultado = await calcularRotaVeiculo(waypoints, v);

    if (resultado) {
      setRotaPolilinha(resultado.polyline);
      setTotalKm(resultado.km);

      if (resultado.polyline.length > 0) {
        setBounds(L.latLngBounds(resultado.polyline).pad(0.1));
      }
    }
  };

  const atualizarVeiculoDoWP = useCallback(
    async (id: string, index: number) => {
      // 1. Calculamos a nova lista IMEDIATAMENTE fora do setWaypoints
      // Isso garante que temos os dados frescos para o cálculo sem depender do estado do React
      const listaAtualizada = waypoints.map((wp) =>
        wp.id === id ? { ...wp, vehicleIndex: index } : wp,
      );

      // 2. Atualizamos o estado para refletir na UI (Sidebar/Cards)
      setWaypoints(listaAtualizada);

      // 3. Invalida os caches afetados para o futuro
      setCacheRotas((old) => {
        const copy = { ...old };
        delete copy[index]; // O veículo que recebeu o ponto
        delete copy["TODOS"];
        // Importante: se o ponto saiu de algum veículo, deveríamos limpar o dele também,
        // mas limpar TODOS é mais seguro para garantir o redesenho.
        return {};
      });

      // 4. Lógica de Redesenho Imediato no Mapa
      // Se o veículo afetado for o que estamos vendo OU se estivermos vendo TODOS
      if (
        veiculoAtivo === "TODOS" ||
        veiculoAtivo === index ||
        waypoints.find((w) => w.id === id)?.vehicleIndex === veiculoAtivo
      ) {
        // Chamamos o cálculo passando explicitamente a lista que acabamos de criar
        // O terceiro parâmetro 'true' força o OSRM a ignorar o cache antigo
        const resultado = await calcularRotaVeiculo(
          listaAtualizada,
          veiculoAtivo,
          true,
        );

        if (resultado) {
          // Atualiza a linha azul e a quilometragem na tela
          setRotaPolilinha(resultado.polyline);
          setTotalKm(resultado.km);

          if (resultado.polyline.length > 0) {
            const newBounds = L.latLngBounds(resultado.polyline);
            setBounds(newBounds.pad(0.1));
          }
        }
      }

      toast.success(`Ponto movido para o Veículo ${index}`);
    },
    [veiculoAtivo, waypoints, calcularRotaVeiculo],
  );
  //SEM UF

  /**
   * Pega o texto bruto do textarea, extrai as duas últimas colunas (Cidade;UF)
   * e agrupa contando quantos registros existem para cada localidade.
   */
  // 1. MÉTODO ISOLADO PARA PREPARAÇÃO E CONTAGEM
  const prepararDadosItinerario = (textoBruto: string) => {
    if (!textoBruto.trim()) return [];

    const linhas = textoBruto
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.includes(";"));

    const agrupamento = new Map<
      string,
      { cidade: string; uf: string; total: number }
    >();

    let linhasComErro = 0;

    linhas.forEach((linha) => {
      const partes = linha.split(";").map((p) => p.trim());

      // Precisamos garantir que existam pelo menos as colunas de Cidade e UF
      if (partes.length >= 2) {
        const uf = partes[partes.length - 1].toUpperCase();
        const cidade = partes[partes.length - 2];

        // VALIDAÇÃO OBRIGATÓRIA: Se cidade OU uf estiverem vazios, não há como roteirizar
        if (!cidade || cidade === "" || !uf || uf === "") {
          linhasComErro++;
          return; // Pula este passageiro/linha
        }

        const chave = `${cidade}-${uf}`.toUpperCase();

        // Verifica se há dados de passageiro antes da cidade
        const colunasAnteriores = partes.slice(0, partes.length - 2);
        const temDadosPassageiro = colunasAnteriores.some(
          (coluna) => coluna.length > 0,
        );

        const registro = agrupamento.get(chave);

        if (registro) {
          if (temDadosPassageiro) registro.total += 1;
        } else {
          agrupamento.set(chave, {
            cidade,
            uf,
            total: temDadosPassageiro ? 1 : 0,
          });
        }
      }
    });

    // Alerta visual para o usuário sobre dados incompletos
    if (linhasComErro > 0) {
      toast(
        `${linhasComErro} registro(s) ignorados por falta de Cidade ou UF.`,
        {
          icon: "⚠️",
          duration: 6000,
          style: {
            border: "1px solid #eba834",
            padding: "16px",
            color: "#713b12",
            fontSize: "14px",
          },
        },
      );
    }

    return Array.from(agrupamento.values()).map((item) => ({
      cidade: item.cidade,
      uf: item.uf,
      qtd: item.total,
      identificador: `${item.cidade}_${item.uf}`.toUpperCase(),
    }));
  };

  const ordenarPorProximidade = (pontos: Waypoint[]) => {
    //console.log("--- INÍCIO ORDENAÇÃO ---");
    //console.log(      "Pontos recebidos:",      pontos.map((p) => ({ nome: p.nome, pax: p.numPassageiros })),    );

    if (pontos.length <= 2) return pontos;

    // Em viagem de IDA, o primeiro ponto (Ex: Itatira) é OBRIGATÓRIO como início
    const resultado = [pontos[0]];

    // CORREÇÃO: Pegamos TODOS os outros pontos para ordenar.
    // Não usamos slice(1, -1) porque o último ponto também tem passageiros na IDA.
    const restantes = [...pontos.slice(1)];

    let pontoAtual = pontos[0];

    while (restantes.length > 0) {
      let indiceMaisProximo = 0;
      let menorDistancia = Infinity;

      for (let i = 0; i < restantes.length; i++) {
        // Cálculo de distância simples
        const d = Math.sqrt(
          Math.pow(pontoAtual.lat - restantes[i].lat, 2) +
            Math.pow(pontoAtual.lng - restantes[i].lng, 2),
        );
        if (d < menorDistancia) {
          menorDistancia = d;
          indiceMaisProximo = i;
        }
      }

      // Remove da lista de restantes e adiciona ao resultado
      pontoAtual = restantes.splice(indiceMaisProximo, 1)[0];
      resultado.push(pontoAtual);
    }

    //console.log("--- FIM ORDENAÇÃO (Otimizada) ---");
    //console.log(      "Resultado final:",      resultado.map((p) => ({ nome: p.nome, pax: p.numPassageiros })),    );

    return resultado;
  };

  // 2. MÉTODO PRINCIPAL DE EXECUÇÃO
  const processarItinerario = async () => {
    if (!inputCidades.trim()) return;
    setLoading(true);

    const dadosFormatados = prepararDadosItinerario(inputCidades);
    const listaTemp: Waypoint[] = [];
    const cacheKey = "geo_cache_v_final_precisa";
    const geoCache = JSON.parse(localStorage.getItem(cacheKey) || "{}");

    setPontoFoco(undefined); // <--- Adicione isso
    setPontoZoom(undefined); // <--- Adicione isso
    setBounds(null);

    // 2. Geocodificação (Transformar texto em Lat/Lng)
    for (const item of dadosFormatados) {
      const { cidade, uf, qtd, identificador } = item;

      // Definimos o objeto base para não repetir código
      const dadosBasePonto = {
        id: btoa(unescape(encodeURIComponent(identificador))).substring(0, 12),
        nome: `${cidade} - ${uf}`,
        numPassageiros: Number(qtd) || 0, // Garante que Itatira leve os passageiros
      };

      // Tenta pegar do cache local
      if (geoCache[identificador]) {
        listaTemp.push({
          ...geoCache[identificador],
          ...dadosBasePonto,
        });
        continue;
      }

      try {
        await new Promise((r) => setTimeout(r, 800)); // Rate limit Nominatim
        const params = new URLSearchParams({
          format: "json",
          city: cidade,
          state: uf,
          country: "Brasil",
          limit: "1",
        });

        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?${params.toString()}`,
        );

        // RENOMEADO: De 'data' para 'geoData' para evitar conflito com dataPartida/Retorno
        const geoData = await res.json();

        if (geoData && geoData[0]) {
          const coords = {
            lat: parseFloat(geoData[0].lat),
            lng: parseFloat(geoData[0].lon),
          };

          // Salva no cache
          geoCache[identificador] = coords;
          localStorage.setItem(cacheKey, JSON.stringify(geoCache));

          listaTemp.push({
            ...coords,
            ...dadosBasePonto,
          });
        }
      } catch (error: any) {
        console.error("Erro no OSRM:", error);
        if (error?.name === "AbortError") {
          toast.error(
            "O cálculo da rota demorou demais. Tente reduzir o número de cidades.",
          );
        } else {
          toast.error(
            "Erro de conexão com o servidor de mapas (CORS/Timeout).",
          );
        }
      }
    }

    //console.log(      "LOG 1: Lista Temp (antes de ordenar):",      listaTemp.map((p) => ({ nome: p.nome, pax: p.numPassageiros })));

    if (listaTemp.length > 0) {
      const listaOtimizada = ordenarPorProximidade(listaTemp);
      //console.log(        "LOG 2: Lista Otimizada:",        listaOtimizada.map((p) => ({ nome: p.nome, pax: p.numPassageiros })),      );
      await calcularRotaLinear(listaOtimizada);
    }

    // Fecha o painel e limpa o loading
    setIsSidebarOpen(false);
    setLoading(false);
  };

  const ajustarHorarioPorCidade = (
    waypointId: string,
    novoHorarioISO: string,
  ) => {
    const wpAlvo = waypoints.find((w) => w.id === waypointId);
    if (
      !wpAlvo ||
      !wpAlvo.previsao ||
      wpAlvo.previsao.includes("Indisponível")
    ) {
      toast.error("Horário base inválido para esta cidade.");
      return;
    }

    try {
      const dataAntiga = new Date(wpAlvo.previsao);
      const dataNova = new Date(novoHorarioISO);
      const diffMs = dataNova.getTime() - dataAntiga.getTime();

      const indiceDestinoFinal = waypoints.length - 2;

      const novosWaypoints = waypoints.map((wp, idx) => {
        // Se não tiver previsão, não há o que ajustar
        if (!wp.previsao || wp.previsao.includes("Indisponível")) return wp;

        const pertenceAoFiltro =
          veiculoAtivo === "TODOS" ||
          wp.id.includes("GARAGEM") ||
          idx === indiceDestinoFinal ||
          (wp.vehicleIndex || 1) === veiculoAtivo;

        if (pertenceAoFiltro) {
          // 1. Ajustar Previsão Padrão
          const dAntiga = new Date(wp.previsao);
          const dNova = new Date(dAntiga.getTime() + diffMs);

          let wpAtualizado = {
            ...wp,
            previsao: dNova.toISOString(),
          };

          // 2. AJUSTAR PREVISÃO RETORNO (O "empurrão")
          // Se o ponto tiver um previsaoRetorno setado, aplicamos o mesmo diffMs
          if (
            wp.previsaoRetorno &&
            !wp.previsaoRetorno.includes("Indisponível")
          ) {
            const retAntiga = new Date(wp.previsaoRetorno);
            const retNova = new Date(retAntiga.getTime() + diffMs);
            wpAtualizado.previsaoRetorno = retNova.toISOString();
          }

          return wpAtualizado;
        }

        return wp;
      });

      setWaypoints(novosWaypoints);
      toast.success(
        veiculoAtivo === "TODOS"
          ? "Cronograma Geral sincronizado!"
          : `Cronograma do Veículo ${veiculoAtivo} sincronizado!`,
      );
    } catch (e) {
      console.error(e);
      toast.error("Erro ao processar novo horário.");
    }
  };

  const ajustarHorarioRetorno = (
    waypointId: string,
    novoHorarioISO: string,
  ) => {
    // 1. Localiza o ponto onde a volta se inicia (o destino comercial)
    const wpAlvo = waypoints.find((w) => w.id === waypointId);

    // Validação de segurança
    if (!wpAlvo) {
      toast.error("Ponto comercial não encontrado.");
      return;
    }

    try {
      const dataNovaSaidaRetorno = new Date(novoHorarioISO);

      // O valor antigo para calcular a diferença:
      // Se já existia um previsaoRetorno, usamos ele.
      // Se não (primeira vez), usamos a própria previsão de chegada (previsao).
      const referenciaAnterior = wpAlvo.previsaoRetorno
        ? new Date(wpAlvo.previsaoRetorno)
        : wpAlvo.previsao
          ? new Date(wpAlvo.previsao)
          : dataNovaSaidaRetorno;

      const diffMs =
        dataNovaSaidaRetorno.getTime() - referenciaAnterior.getTime();

      // 2. Identifica a posição deste ponto no array para saber quem está "à frente"
      const indiceAlvo = waypoints.findIndex((w) => w.id === waypointId);

      const novosWaypoints = waypoints.map((wp, idx) => {
        // Caso A: É o próprio ponto comercial de destino
        if (wp.id === waypointId) {
          return {
            ...wp,
            // ATENÇÃO: A .previsao (chegada) fica intacta como você pediu.
            // Apenas o horário que ele efetivamente SAI para a volta muda.
            previsaoRetorno: dataNovaSaidaRetorno.toISOString(),
          };
        }

        // Caso B: São os pontos seguintes (os trechos de volta no mapa)
        if (idx > indiceAlvo) {
          // Filtro de segurança por veículo (ou frota toda)
          const pertenceAoFiltro =
            veiculoAtivo === "TODOS" ||
            wp.id.includes("GARAGEM") ||
            (wp.vehicleIndex || 1) === veiculoAtivo;

          if (
            pertenceAoFiltro &&
            wp.previsao &&
            !wp.previsao.includes("Indisponível")
          ) {
            const dAntiga = new Date(wp.previsao);
            const dNova = new Date(dAntiga.getTime() + diffMs);

            return {
              ...wp,
              previsao: dNova.toISOString(), // Aqui a .previsao é empurrada pelo atraso/adiantamento
            };
          }
        }

        // Caso C: Pontos de ida (anteriores ao destino)
        return wp;
      });

      setWaypoints(novosWaypoints);
      toast.success("Cronograma de retorno atualizado com sucesso!");
    } catch (e) {
      console.error("Erro ao ajustar retorno:", e);
      toast.error("Erro ao processar horário de retorno.");
    }
  };

  // Função auxiliar para garantir que o mapa e a rota acompanhem a remoção
  const atualizarAposExclusao = useCallback(
    async (novosWaypoints: Waypoint[]) => {
      setWaypoints(novosWaypoints);

      // Limpamos o cache no estado para futuras interações
      setCacheRotas({});

      // Chamamos o cálculo passando os novos pontos e avisando para ignorar o cache atual
      const resultado = await calcularRotaVeiculo(
        novosWaypoints,
        veiculoAtivo,
        true,
      );

      if (resultado) {
        setRotaPolilinha(resultado.polyline);
        setTotalKm(resultado.km);
        if (resultado.polyline.length > 0) {
          setBounds(L.latLngBounds(resultado.polyline).pad(0.1));
        }
      } else if (veiculoAtivo === "TODOS") {
        await calcularRotaLinear(novosWaypoints);
      }
    },
    [veiculoAtivo, calcularRotaVeiculo, calcularRotaLinear],
  );

  // 2. Função de remover (Lixeira) - CORRIGIDA
  const removerPonto = (id: string) => {
    const ponto = waypoints.find((w) => w.id === id);
    if (ponto) {
      // setExcluidos((prev) => [...prev, ponto]);
    }

    const novos = waypoints.filter((w) => w.id !== id);

    // Executa o fluxo de "re-roteamento"
    atualizarAposExclusao(novos);
  };

  // 3. Função de remanejar (Passagem/Check) - CORRIGIDA
  const addPassagemAoPonto = (id: string, passagem?: BusTrip) => {
    const ponto = waypoints.find((w) => w.id === id);
    if (ponto) {
      // setRemanejados((prev) => [...prev, ponto]);
      console.log(passagem);
    }

    const novos = waypoints.filter((w) => w.id !== id);

    // Executa o fluxo de "re-roteamento"
    atualizarAposExclusao(novos);
  };

  // Interface para o payload que o baixarMapaImagem receberá

  const gerarPDF = (vehicleIndex: number) => {
    if (!vehicleIndex) return;
    const payload: MapaImagemConfig = {
      veiculosSelecionados: [1],
      mostrarMapa: false,
      mostrarListaPassageiros: false,
      exibirCabecalho: false,
    };
    baixarExtrategiaDeRotas(payload, "Relátorio de itinerário");
  };

  // Cálculo dinâmico baseado no filtro de veículo ativo
  // 1. Obtenha o mapa primeiro (geralmente vindo do seu input de texto/CSV)
  const mapaPassageiros = extrairPassageirosPorCidade(inputCidades);

  const totalPassageirosGeral = (() => {
    const idsProcessados = new Set();
    const total = waypoints.reduce((acc, wp) => {
      // 1. Ignora Garagens e pontos de retorno (volta)
      if (wp.id.includes("GARAGEM") || wp.isVolta) return acc;

      const pertenceAoVeiculo =
        veiculoAtivo === "TODOS" || (wp.vehicleIndex || 1) === veiculoAtivo;

      if (!pertenceAoVeiculo) return acc;

      const partes = wp.nome.split("-");
      const cidade = partes[0]?.trim().toUpperCase() || "";
      const uf = partes[1]?.trim().toUpperCase() || "";
      const chave = `${cidade}_${uf}`;

      // Busca no mapa
      const listaPessoas =
        mapaPassageiros.get(chave) || mapaPassageiros.get(cidade) || [];

      let novosNestePonto = 0;
      listaPessoas.forEach((p) => {
        // Criamos uma chave única por passageiro
        const idUnico = `${p.nome}-${p.documento}`.toUpperCase();

        if (!idsProcessados.has(idUnico)) {
          idsProcessados.add(idUnico);
          novosNestePonto++;
        } else {
          console.warn(
            `Passageiro duplicado ignorado: ${idUnico} no ponto ${wp.nome}`,
          );
        }
      });

      return acc + novosNestePonto;
    }, 0);
    return total;
  })();

  // 1. Primeiro, identificamos quais IDs de veículos existem nos waypoints atuais
  const idsDosVeiculos = Array.from(
    new Set(waypoints.map((wp) => wp.vehicleIndex || 1)),
  ).sort((a, b) => (a as number) - (b as number));

  // 2. Criamos a Matriz: [ [Rota_V1], [Rota_V2], ... ]
  // Cada sub-array contém: Sede + Pontos do Veículo + Destino Final + Retorno
  const matrizDeRotas = idsDosVeiculos.map((vIndex) => {
    return waypoints.filter((wp, idx) => {
      const isGaragem = wp.id?.includes("GARAGEM");

      // REGRA DE OURO: Se o tipo de viagem for "ida" e o ponto for garagem,
      // ele é descartado imediatamente da matriz.
      if (tipoViagem === "ida" && isGaragem) {
        return false;
      }

      // Identifica o destino final (penúltimo ponto do array original)
      const isDestinoFinal = idx === waypoints.length - 2;

      // Verifica se o ponto pertence ao veículo atual
      const pertenceAoVeiculo = (wp.vehicleIndex || 1) === vIndex;

      // Retorna true se for garagem (em casos de ida-volta),
      // se for o destino preservado ou se o ponto for do veículo.
      return isGaragem || isDestinoFinal || pertenceAoVeiculo;
    });
  });

  const renderizarCabecalhoPDF = (
    doc: any,
    vNum: number,
    kmTotal: number | undefined,
    config: MapaImagemConfig,
    pageWidth: number,
  ) => {
    let tipoTexto = "IDA";
    if (tipoViagem === "ida-volta") {
      tipoTexto = retornoDireto
        ? "IDA E VOLTA DIRETA"
        : "IDA E VOLTA ESPELHADA";
    }

    if (config.exibirCabecalho) {
      // Fundo Escuro Principal
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageWidth, 45, "F");

      // Detalhe lateral Azul
      doc.setFillColor(37, 99, 235);
      doc.rect(0, 0, 5, 45, "F");

      // --- IDENTIFICAÇÃO DO VEÍCULO (MOVIDO PARA O CANTO DIREITO) ---
      doc.setFillColor(30, 41, 59); // Um tom levemente diferente para o badge
      doc.rect(pageWidth - 50, 8, 40, 10, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text(`VEÍCULO ${vNum}`, pageWidth - 30, 14.5, { align: "center" });

      // --- INFORMAÇÕES DA EMPRESA (LADO ESQUERDO) ---
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(16);
      doc.text(user?.fantasia?.toUpperCase() || "DUTOO", 14, 15);

      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(148, 163, 184);

      const razaoSocial = user?.razao || "NÃO INFORMADO";
      const cnpj = user?.cnpj || "00.000.000/0000-00";
      const contato = `${user?.telefone || ""} | ${user?.email || ""}`;

      doc.text(`RAZÃO: ${razaoSocial.toUpperCase()}`, 14, 20);
      doc.text(`CNPJ: ${cnpj}`, 14, 24);
      doc.text(`CONTATO: ${contato.toLowerCase()}`, 14, 28);

      // --- LINHA DIVISORA SUTIL ---
      doc.setDrawColor(51, 65, 85);
      doc.line(14, 31, pageWidth - 14, 31);

      // --- METADADOS DA ROTA (RODAPÉ DO CABEÇALHO) ---
      doc.setFontSize(7);
      doc.setTextColor(255, 255, 255);
      doc.text(`MODALIDADE: ${tipoTexto}`, 14, 36);

      doc.setTextColor(148, 163, 184);
      doc.text(`KM ESTIMADO: ${kmTotal?.toFixed(2) || "---"} KM`, 80, 36);
      doc.text(
        `GERADO EM: ${new Date().toLocaleString("pt-BR")}`,
        pageWidth - 14,
        36,
        { align: "right" },
      );

      return 50; // Retorna o próximo Y (currentY)
    } else {
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text(
        `${user?.fantasia?.toUpperCase()} - VEÍCULO ${vNum} (${tipoTexto})`,
        14,
        15,
      );

      return 28;
    }
  };

  const renderizarMapaPDF = async (
    doc: any,
    currentY: number,
    extrarConfig: MapaImagemConfig,
    toPng: any, // Passamos a função importada como parâmetro
  ) => {
    if (!extrarConfig.mostrarMapa) return currentY;

    doc.setFontSize(12);
    doc.setTextColor(37, 99, 235);
    doc.setFont("helvetica", "bold");
    doc.text("MAPA DO ROTEIRO ESTRATÉGICO", 14, currentY);

    const novoY = currentY + 4;

    const mapElement = document.querySelector(
      "#mapa-captura-executivo .leaflet-container",
    ) as HTMLElement;

    if (mapElement) {
      try {
        const mapDataUrl = await toPng(mapElement, {
          pixelRatio: 2,
          filter: (node: any) =>
            !node.classList?.contains("leaflet-control-container"),
        });

        doc.addImage(mapDataUrl, "PNG", 10, novoY, 190, 80);
        return novoY + 95; // Retorna o Y atualizado após o mapa
      } catch (e) {
        console.error("Erro ao capturar mapa:", e);
      }
    }

    return novoY; // Caso o mapa falhe, retorna o Y logo abaixo do título
  };

  const renderizarTabelaItinerarioPDF = (
    doc: any,
    currentY: number,
    rotaDesteVeiculo: any[],
    autoTable: any,
    resultadoRota: any, // Adicionado para sincronizar o KM total real
  ) => {
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.setFont("helvetica", "bold");
    doc.text("CRONOGRAMA E ITINERÁRIO DE VIAGEM", 14, currentY);

    const startY = currentY + 4;
    let kmAcumulado = 0;
    const totalRealOSRM = resultadoRota?.km || 0;

    const bodyItinerario = rotaDesteVeiculo.map((wp: any, i: number) => {
      const isUltimo = i === rotaDesteVeiculo.length - 1;
      const valorKmTrecho = wp.kmTrecho || 0;
      kmAcumulado += valorKmTrecho;

      // Se for o último ponto, forçamos o KM ACUM. a ser exatamente o total do OSRM
      // Isso absorve pequenas diferenças de arredondamento ou pontos excluídos
      const kmExibicao =
        isUltimo && totalRealOSRM > 0
          ? `${totalRealOSRM.toFixed(1)} KM`
          : `${kmAcumulado.toFixed(1)} KM`;

      const proxPonto = rotaDesteVeiculo[i + 1];
      const trechoNome = proxPonto
        ? `${wp.nome.toUpperCase().replace(" - ", "-")} -> ${proxPonto.nome.toUpperCase().replace(" - ", "-")}`
        : `${wp.nome.toUpperCase().replace(" - ", "-")} (DESTINO)`;

      let dataFormatada = "---";
      if (wp.previsao && !wp.previsao.includes("Indisponível")) {
        try {
          dataFormatada = new Date(wp.previsao).toLocaleString("pt-BR");
        } catch (e) {
          dataFormatada = wp.previsao;
        }
      }

      return [
        (i + 1).toString(),
        trechoNome,
        valorKmTrecho > 0 ? `${valorKmTrecho.toFixed(1)} KM` : "---",
        kmExibicao, // Valor sincronizado com o OSRM
        dataFormatada,
        wp.numPassageiros || "0",
      ];
    });

    autoTable(doc, {
      startY: startY,
      margin: { left: 14, right: 14 },
      head: [["#", "TRECHO", "DISTÂNCIA", "KM ACUM.", "PREVISÃO", "EMB."]],
      body: bodyItinerario,
      theme: "striped",
      headStyles: { fillColor: [30, 41, 59], fontSize: 7.5, halign: "center" },
      styles: { fontSize: 7, cellPadding: 2, valign: "middle" },
      columnStyles: {
        0: { halign: "center", cellWidth: 8 },
        1: { cellWidth: "auto" },
        2: { halign: "right", cellWidth: 25 },
        3: { halign: "right", cellWidth: 25, fontStyle: "bold" },
        4: { halign: "center", cellWidth: 35 },
        5: { halign: "center", cellWidth: 15 },
      },
    });

    const finalY = (doc as any).lastAutoTable?.finalY || currentY + 20;
    return finalY + 12;
  };

  /**
   * MÉTODO 1: RENDERIZAÇÃO DO MANIFESTO (TABELA DE PASSAGEIROS)
   */
  const renderizarManifestoPassageirosPDF = (
    doc: any,
    currentY: number,
    rotaDesteVeiculo: any[],
    mapaPassageiros: Map<string, any[]>,
    extrarConfig: MapaImagemConfig,
    autoTable: any,
  ) => {
    const passageirosVeiculo: string[][] = [];
    const idsPassageirosProcessados = new Set();

    // Contador para o índice (coluna idx)
    let contador = 1;

    rotaDesteVeiculo.forEach((wp) => {
      const partes = wp.nome.split("-");
      const cidadeLimpa = partes[0]?.trim().toUpperCase() || "";
      const estadoLimpo = partes[1]?.trim().toUpperCase() || "";

      const chaveComposta = `${cidadeLimpa}_${estadoLimpo}`;
      const lista = mapaPassageiros.get(chaveComposta) || [];

      lista.forEach((p) => {
        const idUnico = `${p.nome}-${p.documento}`.toUpperCase();

        if (!idsPassageirosProcessados.has(idUnico)) {
          // Formatação manual da data para DD/MM/AA hh:mm
          let dataFormatada = "---";
          if (wp.previsao && !wp.previsao.includes("Indisponível")) {
            try {
              const d = new Date(wp.previsao);
              const dia = String(d.getDate()).padStart(2, "0");
              const mes = String(d.getMonth() + 1).padStart(2, "0");
              const ano = String(d.getFullYear()).slice(-2);
              const hora = String(d.getHours()).padStart(2, "0");
              const min = String(d.getMinutes()).padStart(2, "0");
              dataFormatada = `${dia}/${mes}/${ano} ${hora}:${min}`;
            } catch (e) {
              dataFormatada = wp.previsao;
            }
          }

          passageirosVeiculo.push([
            (contador++).toString(), // Coluna 0: Índice
            p.nome.toUpperCase(),
            p.documento || "---",
            p.tipoDoc || "---",
            p.orgao || "---",
            p.categoria || "---",
            p.colo || "NÃO",
            cidadeLimpa,
            estadoLimpo,
            dataFormatada,
          ]);
          idsPassageirosProcessados.add(idUnico);
        }
      });
    });

    let tempY = currentY;

    if (extrarConfig.mostrarListaPassageiros && passageirosVeiculo.length > 0) {
      if (tempY > 230) {
        doc.addPage();
        tempY = 20;
      }

      doc.setFontSize(11);
      doc.setTextColor(37, 99, 235);
      doc.setFont("helvetica", "bold");
      doc.text("MANIFESTO DE EMBARQUE DETALHADO", 14, tempY);

      autoTable(doc, {
        startY: tempY + 4,
        margin: { left: 10, right: 10 }, // Reduzi as margens laterais para a tabela ficar mais larga
        head: [
          [
            "idx",
            "NOME COMPLETO",
            "Nº DOC",
            "TIPO",
            "ORG",
            "CATEGORIA",
            "COLO",
            "CIDADE",
            "UF",
            "DATA/HORA",
          ],
        ],
        body: passageirosVeiculo,
        theme: "grid",
        headStyles: { fillColor: [15, 23, 42], fontSize: 6, halign: "center" },
        styles: { fontSize: 6, cellPadding: 1, overflow: "linebreak" }, // Aumentado fonte e padding para preencher o novo espaço
        columnStyles: {
          0: { cellWidth: 7, halign: "center" }, // idx
          1: { cellWidth: 65 }, // Nome (+7px)
          2: { cellWidth: 20, halign: "center" }, // Doc (+2px)
          3: { cellWidth: 18, halign: "center" },
          4: { cellWidth: 8, halign: "center" },
          5: { cellWidth: 24, halign: "center" }, // Categoria (+2px)
          6: { cellWidth: 8, halign: "center" },
          7: { cellWidth: 18 }, // Cidade (+2px)
          8: { cellWidth: 7, halign: "center" }, // UF (+1px)
          9: { cellWidth: 18, halign: "center" }, // Data (+1px)
        },
      });

      // O total de aumentos nas larguras acima soma 15px extras distribuídos
      return (doc as any).lastAutoTable?.finalY + 12;
    }

    return tempY;
  };

  /**
   * MÉTODO 2: RESUMO ESTRATÉGICO FINAL (RODAPÉ DE OPERAÇÃO)
   */
  const renderizarResumoOperacaoPDF = (
    doc: any,
    currentY: number,
    vNum: number,
    rotaDesteVeiculo: any[],
    numCidades: number,
    resultadoRota: any,
  ) => {
    let tempY = currentY;

    if (tempY > 245) {
      doc.addPage();
      tempY = 20;
    }

    // --- LÓGICA DE CONTROLE: SE NÃO ENVIAR, CALCULA ---
    let totalPassageirosFinal = 0;
    let totalCidadesFinal = numCidades;

    if (!totalPassageirosFinal || !totalCidadesFinal) {
      const cidadesSet = new Set();
      const cidadesProcessadasP = new Set();
      let somaPassageiros = 0;

      rotaDesteVeiculo.forEach((wp) => {
        if (wp.id.includes("GARAGEM")) return;
        const cidadeNome = wp.nome.split("-")[0]?.trim().toUpperCase();

        if (cidadeNome) {
          cidadesSet.add(cidadeNome);
          // Proteção contra duplicidade em ida e volta espelhada
          if (!cidadesProcessadasP.has(cidadeNome)) {
            somaPassageiros += wp.numPassageiros || 0;
            cidadesProcessadasP.add(cidadeNome);
          }
        }
      });

      totalPassageirosFinal = totalPassageirosFinal || somaPassageiros;
      totalCidadesFinal = totalCidadesFinal || cidadesSet.size;
    }

    const pOrigem = rotaDesteVeiculo[0];
    const pDestino = rotaDesteVeiculo[rotaDesteVeiculo.length - 1];

    const calcularTempoFormatado = () => {
      if (!resultadoRota?.km) return "---";
      const velMedia =
        veiculo === "onibus" ? VELOCIDADE.onibus : VELOCIDADE.passeio;
      const horasDecimais = resultadoRota.km / velMedia;
      const horas = Math.floor(horasDecimais);
      const minutos = Math.round((horasDecimais - horas) * 60);
      return horas > 0 ? `${horas}h ${minutos}min` : `${minutos}min`;
    };

    doc.setFillColor(241, 245, 249);
    doc.rect(10, tempY, 190, 30, "F");
    doc.setDrawColor(203, 213, 225);
    doc.rect(10, tempY, 190, 30, "S");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(`RESUMO FINAL DA OPERAÇÃO - VEÍCULO ${vNum}`, 14, tempY + 7);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    const txtRota = `${pOrigem?.nome.toUpperCase() || "---"} ➔ ${pDestino?.nome.toUpperCase() || "---"}`;

    doc.text(`• ROTA COMPLETA: ${txtRota}`, 14, tempY + 13);
    doc.text(
      `• DISTÂNCIA TOTAL: ${resultadoRota?.km.toFixed(1)} KM`,
      14,
      tempY + 18,
    );
    doc.text(`• TEMPO TOTAL: ${calcularTempoFormatado()}`, 14, tempY + 23);

    doc.text(`• TOTAL EMBARQUES: ${totalPassageirosFinal}`, 110, tempY + 18);
    doc.text(`• CIDADES ATENDIDAS: ${totalCidadesFinal}`, 110, tempY + 23);

    return tempY + 35;
  };

  const renderizarRodapePDF = (doc: any, pageWidth: number) => {
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(
        `DUTOO CONCIERGE ANTT - Página ${i} de ${pageCount}`,
        pageWidth / 2,
        287,
        { align: "center" },
      );
    }
  };

  const baixarExtrategiaDeRotas = async (
    extrarConfig: MapaImagemConfig,
    nameFile?: string,
  ) => {
    if (!user) return toast.error("Usuário não identificado.");

    const idsDosVeiculos = extrarConfig.veiculosSelecionados;
    const toastId = toast.loading("Gerando Estratégia de Frota...");

    // Backup do estado da UI
    const visaoOriginalVeiculo = veiculoAtivo;
    const rotaOriginalPolilinha = rotaPolilinha;
    const kmOriginalTotal = totalKm;
    const boundsOriginal = bounds;

    try {
      const [{ default: jsPDF }, { default: autoTable }, { toPng }] =
        await Promise.all([
          import("jspdf"),
          import("jspdf-autotable"),
          import("html-to-image"),
        ]);

      const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();

      // 1. Extração inicial dos dados brutos do CSV
      const mapaPassageiros = extrairPassageirosPorCidade(inputCidades);

      for (let i = 0; i < idsDosVeiculos.length; i++) {
        const vNum = idsDosVeiculos[i];

        if (i > 0) doc.addPage();

        // --- FILTRAGEM DE DADOS ---
        // Verificamos se o vehicleIndex bate com o vNum (convertendo para Number por segurança)
        const waypointsRender = waypoints.filter((wp, idx) => {
          if (wp.id.includes("GARAGEM")) return true;
          const isDestinoFinal = idx === waypoints.length - 2;
          if (isDestinoFinal) return true;
          return Number(wp.vehicleIndex || 1) === Number(vNum);
        });

        if (waypointsRender.length <= 2) {
          console.warn(
            `⚠️ [PDF] V${vNum}: Poucos pontos encontrados. Verifique o vehicleIndex nos dados.`,
          );
        }

        // CÁLCULO DA ROTA PARA O MAPA
        const resultadoRota = await calcularRotaVeiculo(
          waypointsRender,
          vNum,
          true,
        );

        if (resultadoRota) {
          setVeiculoAtivo(vNum);
          setRotaPolilinha(resultadoRota.polyline);
          setTotalKm(resultadoRota.km);
          if (resultadoRota.polyline.length > 0) {
            const newBounds = L.latLngBounds(resultadoRota.polyline).pad(0.1);
            setBounds(newBounds);
          }
        } else {
          console.error(
            `❌ [PDF] V${vNum}: Falha ao calcular rota (resultadoRota é nulo)`,
          );
        }

        // Espera o Leaflet renderizar a rota específica antes do print
        await new Promise((r) => setTimeout(r, 2500));

        // --- RENDERIZAÇÃO SEQUENCIAL ---

        // 1. Cabeçalho
        let currentY = renderizarCabecalhoPDF(
          doc,
          vNum,
          resultadoRota?.km || 0,
          extrarConfig,
          pageWidth,
        );

        // 2. Mapa
        currentY = await renderizarMapaPDF(doc, currentY, extrarConfig, toPng);

        // 3. Tabela de Itinerário (Cronograma)
        // REMOVIDO OS COLCHETES EXTRAS: A função agora recebe a lista direta
        currentY = renderizarTabelaItinerarioPDF(
          doc,
          currentY,
          waypointsRender,
          autoTable,
          resultadoRota,
        );

        // 4. Manifesto de Passageiros
        currentY = renderizarManifestoPassageirosPDF(
          doc,
          currentY,
          waypointsRender,
          mapaPassageiros,
          extrarConfig,
          autoTable,
        );

        // 5. Resumo Final
        const contagem = processarContagemParaResumo(
          waypointsRender,
          mapaPassageiros,
        );

        renderizarResumoOperacaoPDF(
          doc,
          currentY,
          vNum,
          waypointsRender,
          contagem.totalCidades,
          resultadoRota,
        );
      }

      // Rodapé em todas as páginas
      renderizarRodapePDF(doc, pageWidth);

      let namePrint = `DUTOO_ESTRATEGIA_${Date.now()}`;
      if (nameFile && nameFile.length > 0) {
        namePrint = nameFile.toLocaleLowerCase().replace(".pdf", "");
      }

      // Finalização
      doc.save(`${namePrint}.pdf`);
      toast.success("Estratégia gerada com sucesso!", { id: toastId });
    } catch (err) {
      console.error("❌ [ERRO PDF GENERATION]:", err);
      toast.error("Falha ao gerar PDF. Verifique o console.");
    } finally {
      // Restaurar UI original
      setVeiculoAtivo(visaoOriginalVeiculo);
      setRotaPolilinha(rotaOriginalPolilinha);
      setTotalKm(kmOriginalTotal);
      setBounds(boundsOriginal);
    }
  };

  // Função auxiliar para alimentar o resumo sem duplicar lógica de Set() no PDF
  const processarContagemParaResumo = (
    rota: any[],
    mapa: Map<string, any[]>,
  ) => {
    const cidades = new Set();
    const passageirosUnicos = new Set();

    rota.forEach((wp) => {
      const cidade = wp.nome.split("-")[0]?.trim().toUpperCase();
      if (cidade && !cidade.includes("GARAGEM")) cidades.add(cidade);

      const lista = mapa.get(cidade) || [];
      lista.forEach((p) => passageirosUnicos.add(`${p.nome}-${p.documento}`));
    });

    return {
      totalPassageiros: passageirosUnicos.size,
      totalCidades: cidades.size,
    };
  };

  return (
    <div className="flex h-screen w-full bg-slate-950 text-slate-100 overflow-hidden relative">
      {/* BOTÃO REABRIR PAINEL */}
      {!isSidebarOpen && (
        <div
          className="fixed top-26 z-490 flex items-center group transition-all duration-500"
          style={{
            // No mobile ele fica encostado na esquerda (10px), no desktop segue a sidebar
            left: isMobile ? "15px" : `calc(${sidebarWidth} + 6px)`,
          }}
        >
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="bg-slate-800/80 text-white p-4 rounded-2xl shadow-2xl border border-slate-700 hover:bg-slate-800/90 transition-all flex items-center justify-center active:scale-95"
          >
            <LuSlidersHorizontal size={20} className="text-blue-500" />
          </button>

          {/* Tooltip escondida no mobile para não poluir */}
          {!isMobile && (
            <span className="ml-3 px-3 py-2 bg-slate-900/90 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest rounded-lg border border-slate-700 shadow-2xl opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 pointer-events-none whitespace-nowrap">
              Abrir Painel de Busca
            </span>
          )}
        </div>
      )}
      {/* MODAL IA */}
      {isModalOpen && waypoints.length > 0 && (
        <LoadPassengerModal
          atualizarPassageirosIA={atualizarPassageirosIA}
          inputIA={inputIA}
          setInputIA={setInputIA}
          setIsModalOpen={setIsModalOpen}
        />
      )}

      {/* SIDEBAR DE INPUT: z-[45] para ficar abaixo do menu principal do sistema */}
      <div
        className={`fixed z-490 top-26 transition-all duration-500 ${
          isMobile
            ? "left-0 w-full h-full" // Mobile: Ocupa tudo se aberta
            : "" // Desktop: Mantém o alinhamento original
        } ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
        style={{
          left: isMobile ? "15px" : `calc(${sidebarWidth} + 6px)`,
          display: isSidebarOpen ? "block" : "none",
        }}
      >
        <SiderBarInput
          waypoints={waypoints}
          dataPartida={dataPartida}
          inputCidades={inputCidades}
          isSidebarOpen={isSidebarOpen}
          veiculoAtivo={veiculoAtivo} // Novo
          mudarVisaoVeiculo={mudarVisaoVeiculo} // Novo
          loading={loading}
          processarItinerario={processarItinerario}
          retornoDireto={retornoDireto}
          setDataPartida={setDataPartida}
          setInputCidades={setInputCidades}
          setIsSidebarOpen={setIsSidebarOpen}
          setRetornoDireto={setRetornoDireto}
          setTipoViagem={setTipoViagem}
          setVeiculo={setVeiculo}
          tipoViagem={tipoViagem}
          veiculo={veiculo}
          handleCopyPrompt={handleCopyPrompt}
          handleOpenAI={handleOpenAI}
        />
      </div>

      <div
        className="fixed top-26 z-485 transition-all duration-500 right-22 lg:right-28"
        // 80px de distância da borda direita
      >
        {waypoints.length > 0 && (
          <div className="flex items-center gap-3 pointer-events-none">
            {/* O CardResume e qualquer outro item agora seguem este alinhamento único */}
            <div className="pointer-events-auto">
              <CardResume
                resumo={resumo}
                totalKm={totalKm}
                totalPassageiros={totalPassageirosGeral}
              />
            </div>
          </div>
        )}
      </div>

      {/* SIDEBAR DE INPUT: z-[45] para ficar abaixo do menu principal do sistema */}
      <div
        className="fixed top-26 z-490 flex items-center group transition-all duration-500"
        // Trocamos 'left' por 'right'.
        // Agora ele se baseia na borda direita da tela.
      >
        {waypoints.length > 0 && (
          <div
            className={`fixed top-26 right-3 md:right-9 z-40 flex flex-col gap-3 items-end pointer-events-none`}
          >
            <div className="pointer-events-auto">
              <MenuHamburguer
                baixarExtrategiaDeRotas={baixarExtrategiaDeRotas}
                gerarPDF={gerarPDF}
                handleCopyPrompt={handleCopyPrompt}
                handleOpenAI={handleOpenAI}
                setIsModalOpen={setIsModalOpen}
                onHoverVeiculo={(rota) => setRotaHovered(rota)}
                totalKm={totalKm}
                formatarTempo={formatarTempo}
                removerPonto={removerPonto}
                veiculo={veiculo}
                waypointsMatriz={matrizDeRotas}
                veiculoAtivo={veiculoAtivo}
                tipoViagem={tipoViagem}
                ajustarHorarioPorCidade={ajustarHorarioPorCidade}
                ajustarHorarioRetorno={ajustarHorarioRetorno}
                focarNoPonto={focarNoPonto} // Passe a função que você já criou
                focarNoPontoToZoom={focarNoPontoToZoom}
                mudarVisaoVeiculo={mudarVisaoVeiculo}
                onHoverTrecho={(ini, fim) => {
                  // Se ini e fim existirem, define o par de coordenadas, senão limpa
                  if (ini && fim) setTrechoAtivo([ini, fim]);
                  else setTrechoAtivo(null);
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* ÁREA DO MAPA */}
      <main className="flex-1 bg-slate-200 relative overflow-hidden">
        {/* HUD DIREITO (KM E MENU): fixed e z-[40] */}
        <MapContainerDutoo
          defaultIcon={DefaultIcon}
          removerPonto={removerPonto}
          addPassagemAoPonto={addPassagemAoPonto}
          rotaPolilinha={rotaPolilinha}
          isMobile={isMobile}
          waypoints={
            veiculoAtivo === "TODOS"
              ? waypoints
              : waypoints.filter((wp, idx) => {
                  // 1. Sempre mantém os pontos de Garagem/Sede
                  if (wp.id.includes("GARAGEM")) return true;

                  // 2. Sempre mantém o Destino Final (índice length - 2)
                  const isDestinoFinal = idx === waypoints.length - 2;
                  if (isDestinoFinal) return true;

                  // 3. Filtra os passageiros pelo veículo selecionado
                  return (wp.vehicleIndex || 1) === veiculoAtivo;
                })
          }
          rotaHovered={rotaHovered}
          isSidebarOpen={isSidebarOpen}
          pontoFoco={pontoFoco}
          pontoZoom={pontoZoom}
          trechoDestaque={trechoAtivo}
          bounds={bounds}
          onChangeVehicle={atualizarVeiculoDoWP}
        />
      </main>

      {/* MAPA DE CAPTURA (INVISÍVEL) */}
      <div
        id="mapa-captura-executivo"
        style={{
          width: "1200px",
          height: "600px",
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: -1,
          opacity: 1,
          pointerEvents: "none",
        }}
      >
        {waypoints.length > 0 && (
          <MapContainerDutoo
            isCapturing={true}
            isMobile={isMobile}
            waypoints={
              veiculoAtivo === "TODOS"
                ? waypoints
                : waypoints.filter((wp, idx) => {
                    if (wp.id.includes("GARAGEM")) return true; // <--- GARANTIDO
                    if (idx === waypoints.length - 2) return true; // DESTINO
                    return (wp.vehicleIndex || 1) === veiculoAtivo;
                  })
            }
            rotaPolilinha={rotaPolilinha}
            addPassagemAoPonto={addPassagemAoPonto}
            defaultIcon={DefaultIcon}
            isSidebarOpen={false}
            removerPonto={() => {}}
            bounds={bounds}
            onChangeVehicle={atualizarVeiculoDoWP}
          />
        )}
      </div>
    </div>
  );
}
// estavel
