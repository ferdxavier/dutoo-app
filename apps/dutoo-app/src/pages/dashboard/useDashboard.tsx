import type { SolicitacaoDetails, SolicitacaoResponse } from "@dutoo/core";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import type { ModalConfirmProps } from "../../components/dialog/ConfirmModal";
import { useSidebarContext } from "../../components/SidebarLayout/SidebarLayout";
import { useAuth } from "../../contexts/AuthContext";
import { triggerDownload } from "../../genaretorDocs/generatorSolicitacaoDocs";
import AnttServiceManager from "../../services/api/AnttServiceManager";

export const useDashboard = () => {
  const { user } = useAuth();
  const { isCollapsed } = useSidebarContext();
  const [selectedPlacas, setSelectedPlacas] = useState<string[]>(() => {
    const saved = localStorage.getItem(`${user?.cnpj}_dash_placas`);
    return saved ? JSON.parse(saved) : [];
  });
  const [situacao, setSituacao] = useState<"pendente" | "emitida" | "todas">(
    () =>
      (localStorage.getItem(`${user?.cnpj}_dash_situacao`) as any) ||
      "pendente",
  );
  const [streamSize, setStreamSize] = useState(
    () => Number(localStorage.getItem(`${user?.cnpj}_dash_size`)) || 2,
  );
  const [results, setResults] = useState<SolicitacaoResponse[]>(() => {
    const saved = localStorage.getItem(`${user?.cnpj}_dash_last_results`);
    return saved ? JSON.parse(saved) : [];
  });
  const [searchCard, setSearchCard] = useState("");
  const [searchPlacaFilter, setSearchPlacaFilter] = useState("");
  const [lastUpdate, setLastUpdate] = useState<string | null>(() =>
    localStorage.getItem(`${user?.cnpj}_dash_last_update`),
  );
  const [isStreaming, setIsStreaming] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [modalConfirm, setModalConfirm] = useState<ModalConfirmProps>({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
    isDanger: false,
  });
  // No retorno do hook useDashboard, adicione:
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [generateDocSolicitacaoId, setGenerateDocSolicitacaoId] = useState<
    string | null
  >(null);

  const toggleSelectItem = (numSolicitacao: string) => {
    setSelectedItems((prev) =>
      prev.includes(numSolicitacao)
        ? prev.filter((id) => id !== numSolicitacao)
        : [...prev, numSolicitacao],
    );
  };

  useEffect(() => {
    localStorage.setItem(
      `${user?.cnpj}_dash_placas`,
      JSON.stringify(selectedPlacas),
    );
    localStorage.setItem(`${user?.cnpj}_dash_situacao`, situacao);
    localStorage.setItem(`${user?.cnpj}_dash_size`, streamSize.toString());
  }, [selectedPlacas, situacao, streamSize]);

  const filteredPlacasToSelect = useMemo(() => {
    if (!user?.placas) return [];
    return user.placas
      .filter((p: string) =>
        p.toLowerCase().includes(searchPlacaFilter.toLowerCase()),
      )
      .sort((a: string, b: string) => a.localeCompare(b)); // Ordenação alfabética (A-Z)
  }, [user?.placas, searchPlacaFilter]);

  const handleDownloadPdf = async (
    placa: string,
    numSolicitacao: string,
  ): Promise<void> => {
    if (!placa || !numSolicitacao) {
      toast.error("Informe a placa e o número da solicitação");
      return;
    }

    const idToast = toast.loading("Gerando arquivo...");
    setGenerateDocSolicitacaoId(numSolicitacao);

    try {
      // 1. RECEBE O CONTEÚDO (CHAMADA API)
      const blob = await AnttServiceManager.obterPdfViagem(
        placa,
        numSolicitacao,
      );

      if (!blob) throw new Error("Conteúdo vazio");

      // 2. MANDA PARA O GERADOR DE DOWNLOAD
      triggerDownload(blob, placa, numSolicitacao);

      toast.success(`Arquivo gerado com sucesso!`, { id: idToast });
      setGenerateDocSolicitacaoId(null);
    } catch (error: any) {
      console.error("Erro ao baixar PDF:", error);
      toast.error("Erro crítico no processamento", { id: idToast });
      setGenerateDocSolicitacaoId(null);
    }
  };

  const filteredCards = useMemo(() => {
    const term = searchCard.toLowerCase();

    // 1. Filtragem inicial
    const filtered = results.filter((r) => {
      return (
        r.placa.toLowerCase().includes(term) ||
        r.numSolicitacao?.toLowerCase().includes(term) ||
        r.situacao?.toLowerCase().includes(term) ||
        r.detalhes?.viagem?.municipioDestino?.toLowerCase().includes(term) ||
        r.detalhes?.viagem?.qtdePessoas?.toLowerCase().includes(term) ||
        r.detalhes?.contratante?.nome?.toLowerCase().includes(term) ||
        r.detalhes?.contratante?.documento?.toLowerCase().includes(term)
      );
    });

    // 2. Ordenação Complexa
    return filtered.sort((a, b) => {
      // --- CRITÉRIO 1: PESO POR SITUAÇÃO ---
      const getPeso = (s: string): number => {
        const sit = s.toLowerCase();
        if (sit.includes("pendente")) return 1;
        if (sit.includes("em_aprocação")) return 2;
        if (sit.includes("emitida")) return 3;
        if (sit.includes("autorizada")) return 4;
        if (sit.includes("cancelada")) return 5;
        return 5;
      };

      const pesoA = getPeso(a.situacao);
      const pesoB = getPeso(b.situacao);

      if (pesoA !== pesoB) return pesoA - pesoB;

      // --- CRITÉRIO 2: DATA/HORA DE INÍCIO ---
      const parseData = (
        dStr: string | undefined,
        hStr: string | undefined,
      ): number => {
        if (!dStr) return 8640000000000000; // Valor numérico para data infinita
        try {
          const [d, m, y] = dStr.split("/").map(Number);
          const [hh, mm] = (hStr || "00:00").split(":").map(Number);
          return new Date(y, m - 1, d, hh, mm).getTime();
        } catch {
          return 8640000000000000;
        }
      };

      const dataA = parseData(
        a.detalhes?.viagem?.dtInicio,
        a.detalhes?.viagem?.hrInicio,
      );
      const dataB = parseData(
        b.detalhes?.viagem?.dtInicio,
        b.detalhes?.viagem?.hrInicio,
      );

      if (dataA < dataB) return -1;
      if (dataA > dataB) return 1;

      return a.situacao.localeCompare(b.situacao);
    });
  }, [results, searchCard, situacao, selectedPlacas]);

  const handleConsultar = async (): Promise<void | string> => {
    setModalConfirm({ ...modalConfirm, isOpen: false });

    if (selectedPlacas.length === 0) {
      return toast("Selecione ao menos uma placa.", { icon: "ℹ️" });
    }

    const keyResults = `${user?.cnpj}_dash_last_results`;

    localStorage.setItem(keyResults, JSON.stringify([]));
    setResults([]);

    const limiteData = new Date();
    limiteData.setDate(limiteData.getDate() - 3);
    const atendeFiltros = (item: SolicitacaoResponse) => {
      // 1. Filtro de Placa
      const placaMatch = selectedPlacas.includes(item.placa);

      // 2. Filtro de Situação
      const sitItem = item.situacao?.toLowerCase() || "";
      const sitFiltro = situacao.toLowerCase();

      let situacaoMatch = false;

      if (sitFiltro === "todas") {
        situacaoMatch = true;
      } else if (sitFiltro === "pendente") {
        // CORREÇÃO AQUI: Se o filtro da tela for 'pendente',
        // aceita tanto o status 'pendente' quanto o 'em_aprovacao' que vem do backend
        situacaoMatch =
          sitItem.includes("pendente") || sitItem.includes("em_aprovacao");
      } else {
        // Para os demais casos (emitida, cancelada), mantém o comportamento padrão
        situacaoMatch = sitItem.includes(sitFiltro);
      }

      return placaMatch && situacaoMatch;
    };

    setIsStreaming(true);
    const idToast = toast.loading(`Sincronizando viagens...`);

    try {
      await AnttServiceManager.obterViagensStream(
        (chunk) => {
          //  console.log(`📦 Fatia recebida: ${chunk.length} itens.`);

          const latestSaved = localStorage.getItem(keyResults);
          const baseList: SolicitacaoResponse[] = latestSaved
            ? JSON.parse(latestSaved)
            : [];
          const map = new Map(
            baseList.map((item) => [item.numSolicitacao, item]),
          );
          chunk.forEach((newItem) => {
            const existing = map.get(newItem.numSolicitacao);
            if (existing) {
              const vExisting = (existing.detalhes?.viagem || {}) as any;
              const vNew = (newItem.detalhes?.viagem || {}) as any;

              map.set(newItem.numSolicitacao, {
                ...existing,
                ...newItem,
                detalhes: {
                  ...(existing.detalhes || {}),
                  ...(newItem.detalhes || {}),
                  viagem: {
                    ...vExisting,
                    ...vNew,
                    municipioOrigem:
                      vNew.municipioOrigem ?? vExisting.municipioOrigem,
                    municipioDestino:
                      vNew.municipioDestino ?? vExisting.municipioDestino,
                    dtInicio: vNew.dtInicio ?? vExisting.dtInicio,
                    hrInicio: vNew.hrInicio ?? vExisting.hrInicio,
                  },
                  // RESOLUÇÃO DO ERRO: Garante que 'tipo' nunca seja undefined
                  tipo: newItem.detalhes?.tipo ?? existing.detalhes?.tipo ?? 0,
                } as SolicitacaoDetails,
              });
            } else {
              if (atendeFiltros(newItem)) {
                map.set(newItem.numSolicitacao, newItem);
              }
            }
          });

          // Converte o mapa para lista e filtra novamente (importante para quando a data chega)
          let updatedList = Array.from(map.values()).filter(atendeFiltros);

          // ORDENAÇÃO: Itens com detalhes ou pendentes em cima
          updatedList.sort((a, b) => {
            const aVal = a.detalhes?.viagem?.municipioOrigem ? 1 : 0;
            const bVal = b.detalhes?.viagem?.municipioOrigem ? 1 : 0;
            return bVal - aVal;
          });

          // CORREÇÃO DO SLICE: Garante que o limite total seja respeitado
          if (streamSize > 0) {
            const limiteTotal = streamSize * selectedPlacas.length;
            if (updatedList.length > limiteTotal) {
              updatedList = updatedList.slice(0, limiteTotal);
            }
          }

          localStorage.setItem(keyResults, JSON.stringify(updatedList));
          setResults(updatedList);
        },

        () => {
          setIsStreaming(false);
          toast.success("Sincronização concluída!", { id: idToast });
          const agora = new Date().toLocaleString();
          setLastUpdate(agora);
          localStorage.setItem(`${user?.cnpj}_dash_last_update`, agora);
        },

        (errorData: any) => {
          console.error("⚠️ Erro na fatia:", errorData);
        },

        selectedPlacas,
        situacao as any,
        streamSize,
      );
    } catch (error) {
      console.error("💥 Erro fatal:", error);
      setIsStreaming(false);
      toast.error("Erro na conexão", { id: idToast });
    }
  };

  return {
    user,
    selectedPlacas,
    situacao,
    streamSize,
    results,
    searchCard,
    searchPlacaFilter,
    lastUpdate,
    isStreaming,
    isFocused,
    modalConfirm,
    filteredPlacasToSelect,
    filteredCards,
    isCollapsed,
    selectedItems,
    generateDocSolicitacaoId,
    setSelectedItems,
    toggleSelectItem,
    setSelectedPlacas,
    setSituacao,
    setStreamSize,
    setResults,
    setSearchCard,
    setSearchPlacaFilter,
    setLastUpdate,
    setIsStreaming,
    setIsFocused,
    setModalConfirm,

    handleDownloadPdf,
    handleConsultar,
  };
};
