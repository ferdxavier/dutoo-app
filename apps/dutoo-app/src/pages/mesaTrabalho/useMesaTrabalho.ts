import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useLocation, useNavigate, useParams } from "react-router-dom";

import { toast } from "react-hot-toast";

import {
  EXTRACTION_PROMPT,
  type Passenger,
  type SolicitacaoResponse,
  type StatusProgresso,
} from "@dutoo/core";
import { useAuth } from "../../contexts/AuthContext";
import { handleExportCSVFromText } from "../../genaretorDocs/generatorSolicitacaoDocs";
import AnttServiceManager from "../../services/api/AnttServiceManager";
import GeneralServiceManager from "../../services/api/GeneralServiceManager";
import { validarProporcaoCriancasColo } from "../../utis/validators/passengerValidators";

export function useMesaTrabalho() {
  const { numSolicitacao } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const storageKey = `${user?.cnpj}_rascunho_${numSolicitacao}`;
  // 1. O estado que agora pode ser alterado manualmente
  const [solicitacao, setSolicitacao] = useState<
    SolicitacaoResponse | undefined
  >(undefined);
  // Adicione junto aos outros refs (como o timerRef)
  const timeoutLimpezaRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 2. Sincronização inicial e via URL (Onde estava seu useMemo)

  const [csvPassageiros, setCsvPassageiros] = useState<string>("");
  const [isDigitalizando, setIsDigitalizando] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isModalOpenAddPasseger, setIsModalOpenAddPassenger] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [arquivosSelecionados, setArquivosSelecionados] = useState<File[]>([]);
  const [showOptions, setShowOptions] = useState(false);
  const [isModalIndexSoliOpen, setIsModalIndexSoliOpen] = useState(false);
  const [progresso, setProgresso] = useState<StatusProgresso | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [showIAModal, setShowIAModal] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isProcessingPassenger, setIsProcessingPassenger] = useState(false);
  const [usarComplemento, setUsarComplemento] = useState(false);
  const [newPassenger, setNewPassenger] = useState<Passenger>({
    nome: "",
    numeroDoc: "",
    tipoDoc: "Carteira de Identidade",
    orgao: "SSP",
    situacao: "Brasileiro Maior",
    criancaColo: "NAO",
    telefone: "",
  });

  const qtdePessoasMeta = Number(
    solicitacao?.detalhes?.viagem?.qtdePessoas || 0,
  );

  useEffect(() => {
    // Se já temos a solicitação no estado e o número bate com a URL, não faz nada (evita reset)
    if (solicitacao?.numSolicitacao === numSolicitacao) return;

    // Tenta pegar do state da rota (vinda do clique no dashboard)
    if (location.state?.detalhes) {
      setSolicitacao(location.state.detalhes as SolicitacaoResponse);
      return;
    }

    // Fallback: Busca no localStorage (Caso de Refresh F5)
    const savedResults = localStorage.getItem(
      `${user?.cnpj}_dash_last_results`,
    );
    if (savedResults) {
      const results = JSON.parse(savedResults) as SolicitacaoResponse[];
      const encontrada = results.find(
        (r) => r.numSolicitacao === numSolicitacao,
      );

      if (encontrada) {
        setSolicitacao(encontrada);
      }
    }
  }, [numSolicitacao, location.state]); // Vigia a URL e a navegação

  const iniciarAcompanhamento = useCallback(
    async (placaAlvo: string, solicitacaoAlvo: string) => {
      // 1. Matar qualquer timer anterior para evitar duplicidade
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      const buscar = async () => {
        try {
          // Usamos os argumentos da função (placaAlvo) e não variáveis externas
          const res = await AnttServiceManager.statusDigitalizacao(
            placaAlvo,
            solicitacaoAlvo,
          );

          if (!res.success || !res.data || res.data.status === "not_found") {
            return false;
          }

          const stats = res.data;

          // Atualiza o estado de progresso com o que veio do servidor
          setProgresso(stats);

          // Lógica de encerramento
          if (
            stats.status === "concluido" ||
            stats.status === "erro" ||
            stats.vida === "VELHA"
          ) {
            // Agenda a limpeza da barra
            if (timeoutLimpezaRef.current)
              clearTimeout(timeoutLimpezaRef.current);
            const tempoResidual = stats.vida === "VELHA" ? 3000 : 15000;
            timeoutLimpezaRef.current = setTimeout(() => {
              setProgresso(null);
            }, tempoResidual);

            return false; // Para o loop
          }

          return true; // Continua o loop
        } catch (error) {
          console.error("Erro na busca de progresso:", error);
          return true; // Mantém tentando em caso de erro de rede
        }
      };

      // 2. Execução imediata
      const continuar = await buscar();

      // 3. Se ainda estiver processando, inicia o intervalo
      if (continuar) {
        timerRef.current = setInterval(async () => {
          const podeContinuar = await buscar();
          if (!podeContinuar && timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
        }, 1500);
      }
    },
    [],
  );

  // useEffect corrigido para não entrar em loop e reagir a mudanças de viagem
  useEffect(() => {
    if (solicitacao?.placa && solicitacao?.numSolicitacao) {
      iniciarAcompanhamento(solicitacao.placa, solicitacao.numSolicitacao);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [solicitacao?.numSolicitacao, solicitacao?.placa, iniciarAcompanhamento]);

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) setCsvPassageiros(saved);
  }, [storageKey]);

  useEffect(() => {
    localStorage.setItem(storageKey, csvPassageiros);
  }, [csvPassageiros, storageKey]);

  const stats = useMemo(() => {
    const linhas = csvPassageiros
      .split("\n")
      .filter((l) => l.trim().includes(";"));
    const colos = linhas.filter((l) => l.toUpperCase().includes("SIM")).length;
    return { total: linhas.length, colos };
  }, [csvPassageiros]);

  const handleCloseModalPassenger = () => {
    setIsModalOpenAddPassenger(false);
    setEditingIndex(null); // Limpa o rastro de edição

    // Reseta o objeto para o estado inicial de fábrica
    setNewPassenger({
      nome: "",
      situacao: "Brasileiro Maior",
      tipoDoc: "Carteira de Identidade",
      orgao: "SSP",
      numeroDoc: "",
      criancaColo: "NAO",
      telefone: "",
    });
  };

  const handleEditPassegerFromDigitalizacao = (
    line: string,
    rowIndex: number,
  ) => {
    const cols = line.split(";");

    setNewPassenger({
      nome: cols[0]?.trim() || "",
      numeroDoc: cols[1]?.trim() || "",
      tipoDoc: cols[2]?.trim() || "Carteira de Identidade",
      orgao: cols[3]?.trim() || "SSP",
      situacao: cols[4]?.trim() || "Brasileiro Maior",
      criancaColo: cols[5]?.trim() || "NAO",
      telefone: cols[6]?.trim() || "",
    });

    setEditingIndex(rowIndex); // Salva o índice que estamos mexendo
    setIsModalOpenAddPassenger(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (arquivosSelecionados.length + files.length > 5) {
      return toast.error("Você pode adicionar no máximo 5 arquivos.");
    }
    setArquivosSelecionados((prev) => [...prev, ...files]);
  };

  const rolarParaBase = () => {
    // Usamos um pequeno delay para garantir que a tabela já renderizou
    // se o usuário acabou de adicionar alguém
    setTimeout(() => {
      const element = document.getElementById("scroll-anchor");
      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "end", // Alinha o fim do elemento com o fim da tela
        });
      }
    }, 100);
  };

  const rolarParaTopo = () => {
    // O delay ajuda a garantir que o DOM está estável antes da rolagem
    setTimeout(() => {
      // Você pode usar um ID específico no topo da página ou simplesmente o 'body'
      const element =
        document.getElementById("scroll-top-anchor") || document.body;

      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "start", // Alinha o INÍCIO do elemento com o INÍCIO da tela
        });
      }
    }, 100);
  };

  const handleDownloadCSVATF = () => {
    const passageiros = parseCSV(csvPassageiros);
    if (passageiros.length === 0) return;

    // Gerando apenas as linhas de dados, sem cabeçalho, preservando caracteres originais
    const rows = passageiros
      .map((p) => {
        const nome = String(p.nome || "").trim();
        const doc = String(p.numeroDoc || "").trim();
        const orgao = String(p.orgao || "SSP").trim();

        return `${nome};${doc};${orgao}`;
      })
      .join("\n");

    // Adicionamos o "\ufeff" para garantir que o Windows/Excel/Sistemas
    // identifiquem os acentos (UTF-8) imediatamente.
    const blob = new Blob(["\ufeff" + rows], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `lista_atf_viagem.csv`);
    document.body.appendChild(link);
    link.click();

    // Limpeza
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExtrairPassageirosIA = async () => {
    // 1. Validação inicial
    if (!csvPassageiros.trim() && arquivosSelecionados.length === 0) {
      return toast.error("Adicione texto ou arquivos para processar.");
    }

    // 🔥 BACKUP: Salva o conteúdo original para restaurar em caso de erro/vazio
    const conteudoOriginal = csvPassageiros;

    setIsExtracting(true);
    const idToast = toast.loading("Analisando dados...");

    // Limpa o campo imediatamente para dar feedback visual de que está processando
    setCsvPassageiros("");

    try {
      // 2. Conversão de arquivos para Base64
      const promises = arquivosSelecionados.map((arquivo) => {
        return new Promise<{ base64: string; mimeType: string }>(
          (resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(arquivo);
            reader.onload = () => {
              const base64String = (reader.result as string).split(",")[1];
              resolve({ base64: base64String, mimeType: arquivo.type });
            };
            reader.onerror = (error) => reject(error);
          },
        );
      });

      const arquivosParaEnvio = await Promise.all(promises);

      // 3. Chamada ao Serviço
      const result = await GeneralServiceManager.extrairPassageirosIA(
        conteudoOriginal, // Enviamos o backup, já que o estado local foi limpo
        arquivosParaEnvio,
      );
      // 4. Tratamento do Sucesso
      if (
        result.success &&
        Array.isArray(result.data) &&
        result.data.length > 0
      ) {
        const passageiros = result.data;

        // Formata os dados da IA
        const csvString = passageiros
          .map(
            (p: any) =>
              `${p.nome};${p.numeroDoc || ""};${p.tipoDoc || ""};${p.orgao || ""};${p.situacao || ""};${p.criancaColo || "NAO"};${p.telefone || ""}`,
          )
          .join("\n");

        // 🔥 SOBRESCREVE: Coloca apenas o que a IA encontrou
        setCsvPassageiros(csvString);
        setArquivosSelecionados([]);

        toast.success(`${passageiros.length} passageiro(s) extraído(s)!`, {
          id: idToast,
        });
      } else {
        // 5. Caso não encontre nada ou sucesso sem dados: RESTAURA
        setCsvPassageiros(conteudoOriginal);
        toast(
          "A IA não encontrou dados válidos. O texto original foi mantido.",
          {
            icon: "ℹ️",
            id: idToast,
          },
        );
      }
    } catch (error: any) {
      // 6. Caso ocorra erro técnico: RESTAURA
      console.error("Erro na extração:", error);
      setCsvPassageiros(conteudoOriginal);

      const errorMsg =
        error.response?.data?.error || "Falha na comunicação com a IA.";
      toast.error(errorMsg, { id: idToast });
    } finally {
      setIsExtracting(false);
    }
  };

  const parseCSV = (texto: string): Passenger[] => {
    const cleanText = texto.replace(/```[a-z]*\n?/g, "").replace(/```/g, "");

    return cleanText
      .split("\n")
      .filter((linha) => linha.trim() !== "" && linha.includes(";"))
      .map((linha) => {
        const [nome, doc, tipo, orgao, situacao, colo, fone] = linha.split(";");
        return {
          nome: nome?.trim() || "",
          numeroDoc: !doc || doc.trim() === "" ? "-" : doc.trim(),
          tipoDoc:
            !tipo || tipo.trim() === ""
              ? "Carteira de Identidade"
              : tipo.trim(),
          orgao: !orgao || orgao.trim() === "" ? "-" : orgao.trim(),
          situacao:
            !situacao || situacao.trim() === ""
              ? "Brasileiro Maior"
              : situacao.trim(),
          criancaColo: colo?.trim()?.toUpperCase() === "SIM" ? "SIM" : "NÃO",
          telefone: fone?.trim() || "",
        };
      });
  };

  const handleCsvImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        // Removemos possíveis espaços em branco extras, mas mantemos os dados crus
        setCsvPassageiros(text.trim());
      };
      reader.readAsText(file, "UTF-8");
    }
    // Limpa o input para permitir importar o mesmo arquivo novamente se necessário
    e.target.value = "";
  };
  // 1. Adicionamos o parâmetro 'extras' vindo do modal
  const handleFinalizarDigitalizacao = async (
    sobrescrever: boolean,
    extras: number = 0,
  ) => {
    if (!solicitacao || !solicitacao.placa || !solicitacao.numSolicitacao) {
      toast.error("Placa ou número de solicitação não foram informados.");
      return;
    }

    // --- 1. LIMPEZA DE SEGURANÇA ---
    if (timeoutLimpezaRef.current) {
      clearTimeout(timeoutLimpezaRef.current);
      timeoutLimpezaRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    setShowConfirmModal(false);

    try {
      let rawPassageiros = parseCSV(csvPassageiros);

      // Limpeza de cabeçalho
      if (
        rawPassageiros.length > 0 &&
        (rawPassageiros[0].nome?.toUpperCase().includes("NOME") ||
          rawPassageiros[0].numeroDoc?.toUpperCase().includes("DOCUMENTO"))
      ) {
        rawPassageiros.shift();
      }

      if (rawPassageiros.length === 0 && extras === 0)
        throw new Error("A lista está vazia ou inválida.");

      // Mapeamento e Normalização
      const passageiros = rawPassageiros.map((p: any) => ({
        ...p,
        nome: (p.nome || "").trim().toUpperCase().substring(0, 60),
        numeroDoc: (p.numeroDoc || "").trim().toUpperCase().substring(0, 60),
        tipoDoc: (p.tipoDoc || "Carteira de Identidade").trim(),
        orgao: (p.orgao || "SSP").trim().toUpperCase(),
        situacao: (p.situacao || "Brasileiro Maior").trim(),
        criancaColo: (p.criancaColo || "NAO").trim().toUpperCase(),
        telefone: (p.telefone || "").replace(/\D/g, "").substring(0, 12),
      }));

      // --- 2. LÓGICA DE COMPLEMENTO (USANDO O VALOR DO MODAL) ---
      // Agora priorizamos o 'extras' que veio direto do input do usuário no modal
      let valorComplemento = extras;

      // --- 3. VALIDAÇÃO DE PROPORÇÃO DE CRIANÇAS DE COLO ---
      const validacao = validarProporcaoCriancasColo(passageiros);
      if (!validacao.isValid) {
        toast.error(validacao.message, { duration: 6000, icon: "⚠️" });
        return;
      }

      // --- 4. PREPARAÇÃO DA INTERFACE ---
      setIsDigitalizando(true);
      const loadingToast = toast.loading("Enviando dados para a ANTT...");

      const payload = {
        placa: solicitacao.placa,
        numSolicitacao: solicitacao.numSolicitacao,
        passageiros,
      };

      rolarParaTopo();

      // Total para a barra de progresso: rascunho + extras solicitados
      const totalProcessamento = passageiros.length + valorComplemento;

      setProgresso({
        placa: solicitacao.placa,
        solicitacao: solicitacao.numSolicitacao,
        processId: sobrescrever ? "REMOVE_PASSENGER" : "ADD_PASSENGER",
        total: totalProcessamento,
        processados: 0,
        porcentagem: "0.00%",
        status: "processando",
        vida: "ATIVA",
        lastUpdate: Date.now(),
      });

      // --- 5. DISPARO PARA O BACKEND ---
      AnttServiceManager.digitalizar(payload, valorComplemento, sobrescrever)
        .then((result) => {
          if (result.success) {
            toast.success("Enviado para ANTT!", { id: loadingToast });
            setCsvPassageiros("");

            setProgresso({
              placa: solicitacao.placa,
              solicitacao: solicitacao.numSolicitacao,
              processId: "ADD_PASSENGER",
              total: totalProcessamento,
              processados: totalProcessamento,
              porcentagem: "100.00%",
              status: "processando",
              vida: "VELHA",
              lastUpdate: Date.now(),
            });

            setTimeout(() => {
              setProgresso(null);
              setUsarComplemento(false);
            }, 1500);
          } else {
            toast.error(result.error || "Erro ao iniciar.", {
              id: loadingToast,
            });
            setProgresso(null);
          }
          setIsDigitalizando(false);
        })
        .catch((err) => {
          console.error("Erro no AnttServiceManager:", err);
          toast.error("Falha na conexão com o servidor.", { id: loadingToast });
          setIsDigitalizando(false);
          setProgresso(null);
        });

      setTimeout(() => {
        iniciarAcompanhamento(solicitacao.placa, solicitacao.numSolicitacao);
      }, 5000);
    } catch (error: any) {
      toast.error(error.message || "Erro inesperado no processamento.");
      setIsDigitalizando(false);
      setProgresso(null);
    }
  };

  const handleAddPassengerToDraft = () => {
    if (!newPassenger.nome) return toast.error("Nome é obrigatório");

    setIsProcessingPassenger(true);
    const newLine = `${newPassenger.nome.trim()};${newPassenger.numeroDoc || ""};${newPassenger.tipoDoc || "Carteira de Identidade"};${newPassenger.orgao || "SSP"};${newPassenger.situacao || "Brasileiro Maior"};${newPassenger.criancaColo || "NAO"};${newPassenger.telefone || ""}`;

    if (editingIndex !== null) {
      const allLines = csvPassageiros.split("\n");
      allLines[editingIndex] = newLine;
      setCsvPassageiros(allLines.join("\n"));
      toast.success("Atualizado!");
    } else {
      setCsvPassageiros((prev) =>
        prev.trim() ? `${prev.trim()}\n${newLine}` : newLine,
      );
      toast.success("Adicionado!");
    }

    // CHAMA O RESET AQUI TAMBÉM
    setIsProcessingPassenger(false);
    handleCloseModalPassenger();
  };

  const handleDeletePassenger = (index: number) => {
    const lines = csvPassageiros.split("\n");
    setCsvPassageiros(lines.filter((_, i) => i !== index).join("\n"));
  };

  const handleCopyPrompt = async () => {
    const messageSuccess =
      "Instruções copiadas! Cole no seu IA junto com sua imagem/lista.";

    try {
      // 1. Tenta usar a API moderna (Clipboard API)
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(EXTRACTION_PROMPT);
        toast.success(messageSuccess);
      } else {
        // 2. Fallback para navegadores antigos ou HTTP (ExecCommand)
        const textArea = document.createElement("textarea");
        textArea.value = EXTRACTION_PROMPT;

        // Estilização para garantir que o elemento não apareça na tela
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        textArea.style.top = "0";

        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        const successful = document.execCommand("copy");
        document.body.removeChild(textArea);

        if (successful) {
          toast.success(messageSuccess);
        } else {
          throw new Error("Comando de cópia retornou falso");
        }
      }
    } catch (err) {
      console.error("Erro ao copiar:", err);
      toast.error(
        "Não foi possível copiar automaticamente. Tente selecionar o texto manualmente.",
      );
    }
  };

  const handleIndexConfirm = (solicitacaoEscolhida: SolicitacaoResponse) => {
    // Validação básica: se não tem o principal, não prossegue
    if (!solicitacaoEscolhida?.numSolicitacao) {
      return toast.error("Dados da solicitação inválidos.");
    }

    // 1. Atualiza o estado local IMEDIATAMENTE
    setSolicitacao(solicitacaoEscolhida);

    // 2. Persistência Inteligente no LocalStorage
    try {
      const storageKey = `${user?.cnpj}_dash_last_results`;
      const savedResults = localStorage.getItem(storageKey);

      let listaAtualizada: SolicitacaoResponse[] = [];

      if (savedResults) {
        try {
          listaAtualizada = JSON.parse(savedResults);
          // Garantimos que seja um array antes de filtrar
          if (!Array.isArray(listaAtualizada)) listaAtualizada = [];
        } catch {
          listaAtualizada = [];
        }
      }

      // Removemos qualquer duplicata baseada no numSolicitacao
      listaAtualizada = listaAtualizada.filter(
        (r) => r.numSolicitacao !== solicitacaoEscolhida.numSolicitacao,
      );

      // Inserimos a nova no topo (posição 0)
      listaAtualizada.unshift(solicitacaoEscolhida);

      // Salvamos (limite de 20 para performance)
      localStorage.setItem(
        storageKey,
        JSON.stringify(listaAtualizada.slice(0, 30)),
      );
    } catch (error) {
      console.error("Falha ao sincronizar cache local:", error);
    }

    // 3. Navegação Silenciosa
    navigate(`/add-passenger/${solicitacaoEscolhida.numSolicitacao}`, {
      replace: true,
    });
  };

  return {
    numSolicitacao,
    navigate,
    location,
    user,
    storageKey,
    solicitacao,
    setSolicitacao,
    timeoutLimpezaRef,
    csvPassageiros,
    setCsvPassageiros,
    isDigitalizando,
    setIsDigitalizando,
    isExtracting,
    setIsExtracting,
    isModalOpenAddPasseger,
    setIsModalOpenAddPassenger,
    showConfirmModal,
    setShowConfirmModal,
    arquivosSelecionados,
    setArquivosSelecionados,
    showOptions,
    setShowOptions,
    isModalIndexSoliOpen,
    setIsModalIndexSoliOpen,
    progresso,
    setProgresso,
    timerRef,
    showIAModal,
    setShowIAModal,
    editingIndex,
    setEditingIndex,
    newPassenger,
    setNewPassenger,
    qtdePessoasMeta,
    iniciarAcompanhamento,
    stats,
    isProcessingPassenger,
    usarComplemento,
    setUsarComplemento,
    handleCloseModalPassenger,
    handleEditPassegerFromDigitalizacao,
    handleFileChange,
    rolarParaBase,
    handleExportCSVFromText,
    handleDownloadCSVATF,
    handleExtrairPassageirosIA,
    parseCSV,
    handleCsvImport,
    handleFinalizarDigitalizacao,
    handleAddPassengerToDraft,
    handleDeletePassenger,
    handleCopyPrompt,
    handleIndexConfirm,
  };
}
