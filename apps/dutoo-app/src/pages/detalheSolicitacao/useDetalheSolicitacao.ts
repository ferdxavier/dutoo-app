import type {
  MotoristaUpdateViagem,
  Passenger,
  PassengerResponse,
  StatusProgresso,
} from "@dutoo/core";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";

import { type Motorista, type SolicitacaoResponse } from "@dutoo/core";
import type { ModalConfirmAdditionalWorkProps } from "../../components/dialog/ConfirmDialogAdditionalWork";
import { useAuth } from "../../contexts/AuthContext";
import {
  handleExportCSVFromModel,
  handleExportPDF,
} from "../../genaretorDocs/generatorSolicitacaoDocs";
import AnttServiceManager from "../../services/api/AnttServiceManager";
import { calcularPassageiroStats } from "../../utis/calculator/calculatorPassageiros";
import { validarProporcaoCriancasColo } from "../../utis/validators/passengerValidators";

export const useDetalheSolicitacao = () => {
  const { numSolicitacao } = useParams<{ numSolicitacao: string }>();
  const navigate = useNavigate();

  const [solicitacao, setSolicitacao] = useState<SolicitacaoResponse | null>(
    null,
  );
  const [passageirosAPI, setPassageirosAPI] = useState<PassengerResponse[]>([]);
  const [loadingPassageiros, setLoadingPassageiros] = useState(true);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [isUpdatingPassenger, setIsUpdatingPassenger] =
    useState<boolean>(false);
  const [anttIdUpdating, setAnttIdUpdating] = useState<string | null>(null);
  const [searchPassageiro, setSearchPassageiro] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [isModalOpenAddPassenger, setIsModalOpenAddPassenger] = useState(false);
  const [isModalOpenUpdatePassenger, setIsModalOpenUpdatePassenger] =
    useState(false);
  const isPendente = solicitacao?.situacao?.toLowerCase().includes("pendente");
  const isEmitida = solicitacao?.situacao?.toLowerCase().includes("emitida");
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const { user } = useAuth();
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutLimpezaRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isDecisionOpen, setIsDecisionOpen] = useState(false);
  const [dadosTransferencia, setDadosTransferencia] =
    useState<SolicitacaoResponse | null>(null);
  const [isModalIndexSoliOpen, setIsModalIndexSoliOpen] = useState(false);
  const [progresso, setProgresso] = useState<StatusProgresso | null>(null);
  const [isUpdatingScale, setIsUpdatingPassengerScale] = useState(false);

  const [isUpdatingDtInicial, setIsUpdatingPassengerDtInicial] =
    useState(false);
  // Dentro do componente pai
  // 1. Estados de Cache Global (Dentro do componente Pai)
  const [listaGlobalMotoristas, setListaGlobalMotoristas] = useState<
    Motorista[]
  >([]);
  const [foiBuscadoMotoristas, setFoiBuscadoMotoristas] = useState(false);
  const [isCarregandoMotoristas, setIsCarregandoMotoristas] = useState(false);
  const [isAddNewDriver, setIsAddNewDriver] = useState(false);
  const [isAddNewPassenger, setIsAddNewPassenger] = useState(false);

  // Estado inicial limpo para o novo passageiro
  const [newPassenger, setNewPassenger] = useState<Passenger>({
    idAntt: "",
    nome: "",
    situacao: "Brasileiro Maior",
    tipoDoc: "Carteira de Identidade",
    orgao: "SSP",
    numeroDoc: "",
    criancaColo: "NAO",
    telefone: "",
  });

  const [modalConfirm, setModalConfirm] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    isDanger?: boolean;
  }>({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
  });
  const [modalEmitirSoliConfirm, setModalEmitirSoliConfirm] =
    useState<ModalConfirmAdditionalWorkProps>({
      isOpen: false,
      title: "Emitir viagem",
      message:
        "Esta ação é irreversível e, pois confirmar, a solicitação não poderá ser mais alterada.",
      isDanger: true,
      lockText: "Emitir",
      onConfirm: async () => {},
    });

  // 2. Função de Busca Única (Protegida contra Null e repetições)
  const buscarMotoristasUmaVez = async (): Promise<void> => {
    if (foiBuscadoMotoristas || isCarregandoMotoristas || !solicitacao) return;

    setIsCarregandoMotoristas(true);
    try {
      const resp = await AnttServiceManager.obterMotoristasDisponiveis(
        solicitacao.placa,
        solicitacao.numSolicitacao,
      );
      if (resp.success) {
        setListaGlobalMotoristas(resp.data || []);
        setFoiBuscadoMotoristas(true);
      }
    } catch (error) {
      console.error("Erro ao buscar condutores:", error);
    } finally {
      setIsCarregandoMotoristas(false);
    }
  };

  useEffect(() => {
    // Capturamos o número que está no estado atualmente para comparar
    const numNoEstado = solicitacao?.numSolicitacao;
    const jaTemPassageiros =
      (solicitacao?.detalhes?.passageiros?.length ?? 0) > 0;

    // 1. TRAVA DE RECURSIVIDADE E PERFORMANCE:
    // Só prosseguimos se o número da URL for diferente do que já temos no estado
    // OU se ainda não temos os passageiros.
    if (numNoEstado === numSolicitacao && jaTemPassageiros) {
      return; // Mata a execução aqui e evita o loop
    }

    // 2. Fluxo normal (F5 ou troca de viagem pela URL)
    const savedResults = localStorage.getItem(
      `${user?.cnpj}_dash_last_results`,
    );
    if (savedResults) {
      const results: SolicitacaoResponse[] = JSON.parse(savedResults);
      const item = results.find((r) => r.numSolicitacao === numSolicitacao);

      if (item) {
        // Se o item que achamos for DIFERENTE do que já está no estado, atualizamos
        if (item.numSolicitacao !== numNoEstado) {
          setSolicitacao(item);
        }
        // Buscamos os passageiros apenas se necessário
        item && fetchPassageiros(item);
      } else {
        setLoadingPassageiros(false);
      }
    }
    // REMOVEMOS 'solicitacao' das dependências e usamos apenas o 'numSolicitacao'
    // ou apenas propriedades primitivas para evitar o ciclo.
  }, [numSolicitacao]);

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  const fetchPassageiros = async (data: SolicitacaoResponse) => {
    try {
      setLoadingPassageiros(true);

      const response = await AnttServiceManager.obterPassageirosRegistrados(
        data.placa,
        data.numSolicitacao,
        Number(data.tipo) || 1,
      );

      if (response.success) {
        setPassageirosAPI(response.data);
      } else {
        // --- MELHORIA AQUI ---
        // Tradução de mensagens técnicas para mensagens de negócio
        let errorMessage = response.error;

        if (
          response.code === "ANTT_AUTH_ERROR" ||
          response.code === "INVALID_ANTT_CREDENTIALS"
        ) {
          errorMessage =
            "Senha da ANTT inválida ou expirada. Verifique suas configurações.";
        } else if (
          response.error?.includes("500") ||
          response.error?.includes("status code 500")
        ) {
          errorMessage =
            "Falha na autenticação com o Portal ANTT. Verifique sua senha.";
        }

        toast.error(errorMessage, {
          id: "antt-error",
          duration: 6000,
          icon: "🔐",
        });
      }
    } catch (err: any) {
      console.error("Erro inesperado:", err);

      // Caso o erro venha direto do catch (ex: AxiosError)
      const msg =
        err.response?.status === 500
          ? "Erro de credenciais ou instabilidade no portal ANTT."
          : "Não foi possível carregar os passageiros.";

      toast.error(msg, { id: "antt-critical" });
    } finally {
      setLoadingPassageiros(false);
    }
  };
  const stats = useMemo(
    () => calcularPassageiroStats(passageirosAPI),
    [passageirosAPI],
  );

  const filteredPassageiros = useMemo(() => {
    return passageirosAPI
      .filter(
        (p) =>
          p.nome.toLowerCase().includes(searchPassageiro.toLowerCase()) ||
          p.numeroDoc?.includes(searchPassageiro),
      )
      .sort((a, b) => a.nome.localeCompare(b.nome));
  }, [passageirosAPI, searchPassageiro]);

  const handleSucessoTransferencia = (
    solicitacaoAtualizada: SolicitacaoResponse,
  ) => {
    // Guardamos a solicitação "montada" com os passageiros novos
    setDadosTransferencia(solicitacaoAtualizada);
    // Fechamos o modal de envio e abrimos o de decisão
    setIsDecisionOpen(true);
  };

  const atualizarEstadoLocalPassageiros = (
    novoPassageiro: PassengerResponse,
    idAntigo: string,
  ) => {
    setPassageirosAPI((prev) => {
      // 1. Remove o passageiro antigo e adiciona o novo (que veio do backend com novo ID)
      const filtrados = prev.filter((p) => p.idAntt !== idAntigo);
      const novaLista = [...filtrados, novoPassageiro];

      // 2. Ordena obrigatoriamente por nome (Ordem Alfabética)
      return novaLista.sort((a, b) =>
        a.nome.localeCompare(b.nome, "pt-BR", { sensitivity: "base" }),
      );
    });
  };
  const executeExcluirPassageiro = async (p: PassengerResponse) => {
    if (!p.idAntt || !solicitacao) return;

    setModalConfirm((prev) => ({ ...prev, isOpen: false }));

    try {
      setIsDeleting(p.idAntt);
      const res = await AnttServiceManager.excluirPassageiroAntt(
        solicitacao.placa,
        solicitacao.numSolicitacao,
        p.idAntt,
      );

      if (res.success) {
        setPassageirosAPI((prev) =>
          prev.filter((item) => item.idAntt !== p.idAntt),
        );
        toast.success("Passageiro removido com sucesso.");
      } else {
        // --- TRATAMENTO AMIGÁVEL DE ERROS DE CREDENCIAIS ---
        let msg = res.error || "Erro ao excluir passageiro.";

        // Se o erro for de autenticação (mesmo vindo como 500 no envelope)
        if (
          res.code === "ANTT_AUTH_ERROR" ||
          res.error?.includes("500") ||
          res.error?.includes("autenticação")
        ) {
          msg =
            "Sua senha da ANTT parece inválida ou expirou. Verifique as configurações.";
        }

        toast.error(msg, {
          id: "excluir-antt-error",
          duration: 6000,
          icon: "🔐",
        });
      }
    } catch (err: any) {
      console.error("Erro na exclusão:", err);

      // Tratamento para erro de rede ou 500 vindo direto do Axios
      const isAuthError =
        err.response?.status === 500 || err.message?.includes("500");
      const msg = isAuthError
        ? "Falha de autenticação no portal ANTT. Verifique sua senha."
        : "Não foi possível conectar ao portal para excluir.";

      toast.error(msg, { icon: "🚫" });
    } finally {
      setIsDeleting(null);
    }
  };

  // --- ALTERAÇÃO 1: EXECUTE LIMPAR TUDO COM PROGRESSO IMEDIATO ---
  const executeLimparTudo = async () => {
    if (!solicitacao) return;
    setMenuOpen(false);
    setModalConfirm((prev) => ({ ...prev, isOpen: false }));

    if (timeoutLimpezaRef.current) {
      clearTimeout(timeoutLimpezaRef.current);
      timeoutLimpezaRef.current = null;
    }

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const loadingToast = toast.loading("Limpando manifesto na ANTT...");

    try {
      // Reset local do progresso
      setProgresso({
        placa: solicitacao.placa,
        solicitacao: solicitacao.numSolicitacao,
        processId: "REMOVE_PASSENGER",
        total: passageirosAPI.length || 1,
        processados: 0,
        porcentagem: "0.00%",
        status: "processando",
        vida: "ATIVA",
        lastUpdate: Date.now(),
      });

      AnttServiceManager.limparListaPassageiros(
        solicitacao.placa,
        solicitacao.numSolicitacao,
      )
        .then((res) => {
          if (res.success) {
            toast.success("Exclusão iniciada!", { id: loadingToast });
          } else {
            // --- TRATAMENTO AMIGÁVEL NO RETORNO DA API ---
            let msg = res.error || "Erro ao iniciar limpeza.";

            if (res.code === "ANTT_AUTH_ERROR" || res.error?.includes("500")) {
              msg =
                "Senha ANTT inválida ou expirada. Verifique suas configurações.";
            }

            toast.error(msg, { id: loadingToast, duration: 6000, icon: "🔐" });
            setProgresso(null);
          }
        })
        .catch((err: any) => {
          // --- TRATAMENTO AMIGÁVEL NO ERRO DE CONEXÃO/REDE ---
          const isAuthError =
            err.response?.status === 500 || err.message?.includes("500");
          const msg = isAuthError
            ? "Falha de autenticação na ANTT. Verifique sua senha."
            : "Falha na conexão com o servidor.";

          toast.error(msg, {
            id: loadingToast,
            icon: isAuthError ? "🔐" : "🚫",
          });
          setProgresso(null);
        });

      // Inicia o acompanhamento
      setTimeout(() => {
        iniciarAcompanhamento(solicitacao.placa, solicitacao.numSolicitacao);
      }, 5000);
    } catch (err) {
      toast.error("Erro no processamento interno.", { id: loadingToast });
      setProgresso(null);
    }
  };

  // --- ALTERAÇÃO 2: ACOMPANHAMENTO COM ATUALIZAÇÃO AUTOMÁTICA DA TABELA ---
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
            // Sincroniza a tabela (O que você confirmou que funciona 100%)
            const responseSync =
              await AnttServiceManager.obterPassageirosRegistrados(
                placaAlvo,
                solicitacaoAlvo,
                1,
              );
            if (responseSync.success && responseSync.data) {
              setPassageirosAPI(responseSync.data);
            }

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

  const handleExcluirPassageiro = (p: PassengerResponse) => {
    if (!p.idAntt) {
      toast.error("O código do passageiro não foi encontrado.");
      return;
    }
    // AJUSTE 1: REGRA DE NEGÓCIO DE PROPORÇÃO ANTES DE EXCLUIR
    const isCrianca =
      p.criancaColo?.toUpperCase() === "SIM" || p.nome?.includes("(C)");

    if (!isCrianca) {
      const adultosAtuais = passageirosAPI.filter(
        (pass) =>
          pass.criancaColo?.toUpperCase() !== "SIM" &&
          !pass.nome?.includes("(C)"),
      ).length;
      const criancasAtuais = stats.criancas;

      if (adultosAtuais - 1 < criancasAtuais) {
        return toast.error(
          `Ação bloqueada: Restariam ${adultosAtuais - 1} adultos para ${criancasAtuais} crianças de colo.`,
        );
      }
    }

    setModalConfirm({
      isOpen: true,
      title: "Confirmar Exclusão",
      message: `Deseja remover ${p.nome} desta viagem?`,
      onConfirm: () => executeExcluirPassageiro(p),
      isDanger: true,
    });
  };

  const handleLimparTudo = () => {
    setModalConfirm({
      isOpen: true,
      title: "Excluir Todos",
      message: `Você tem certeza que deseja remover todos os ${passageirosAPI.length} passageiros? Esta ação é irreversível.`,
      onConfirm: executeLimparTudo,
      isDanger: true,
    });
  };

  const [idMotoristaEmFoco, setIdMotoristaEmFoco] = useState<string | null>(
    null,
  );

  // No componente Pai

  const handleUpdateMotorista = async (
    novoMoto: MotoristaUpdateViagem,
  ): Promise<void> => {
    if (!solicitacao || isUpdatingScale) return;

    // 1. Preparar a nova lista localmente para comparação
    const motoristasAtuaisNoEstado = [
      ...(solicitacao.detalhes?.motoristas || []),
    ];
    const indexReal = novoMoto.index - 1;

    const novaListaPotencial = [...motoristasAtuaisNoEstado];
    novaListaPotencial[indexReal] = {
      id: novoMoto.id,
      nome: novoMoto.nome,
      cpf: novoMoto.cpf,
      ativo: true,
      index: novoMoto.index,
    } as Motorista;

    const listaOrdenada = novaListaPotencial.filter(Boolean);

    // 2. Lógica de Verificação (Deep Check)
    const motoristasOriginais = solicitacao.detalhes?.motoristas || [];
    const saoIdenticos =
      listaOrdenada.length === motoristasOriginais.length &&
      listaOrdenada.every((m, i) => m.id === motoristasOriginais[i]?.id);

    if (saoIdenticos) {
      //console.log("Escala idêntica à atual. Requisição abortada.");
      return;
    }

    const isNovo =
      novoMoto.index > (solicitacao.detalhes?.motoristas?.length || 0);
    setIsAddNewDriver(isNovo);

    const motoristaAntigo = solicitacao.detalhes?.motoristas?.find(
      (m) => m.index === novoMoto.index,
    );

    const idParaFoco = motoristaAntigo?.id || novoMoto.id;
    setIdMotoristaEmFoco(String(idParaFoco));
    setIsUpdatingPassengerScale(true);

    try {
      const payloadMotoristas = {
        moto1: listaOrdenada[0] || null,
        moto2: listaOrdenada[1] || null,
        moto3: listaOrdenada[2] || null,
      };

      const resp = await AnttServiceManager.alterarViagemParcial(
        solicitacao.placa,
        solicitacao.numSolicitacao,
        { motoristas: payloadMotoristas },
      );

      if (resp.success && resp.data) {
        sincronizarDadosViagem(resp.data);
        toast.success("Escala de motoristas atualizada!");
      } else {
        // --- TRATAMENTO AMIGÁVEL PARA ERRO DE NEGÓCIO/500 ---
        let msg = resp.error || "Erro ao atualizar motorista.";

        if (resp.code === "ANTT_AUTH_ERROR" || resp.error?.includes("500")) {
          msg =
            "Senha da ANTT inválida ou expirada. Verifique suas configurações.";
        }

        toast.error(msg, {
          id: "motorista-antt-error",
          duration: 6000,
          icon: "🔐",
        });
      }
    } catch (error: any) {
      // --- TRATAMENTO AMIGÁVEL PARA ERRO DE REDE/CATCH ---
      console.error("Erro na atualização de motorista:", error);

      const isAuthError =
        error.response?.status === 500 || error.message?.includes("500");
      const msg = isAuthError
        ? "Falha de autenticação no portal ANTT. Verifique sua senha."
        : "Não foi possível conectar ao portal da ANTT.";

      toast.error(msg, { icon: isAuthError ? "🔐" : "🚫" });
    } finally {
      setIsAddNewDriver(false);
      setIsUpdatingPassengerScale(false);
      setIdMotoristaEmFoco(null);
    }
  };

  const handleOpenExcluirMotorista = async (
    index: number,
    motorista: Motorista,
  ): Promise<void> => {
    if (isUpdatingScale) return;

    setModalConfirm({
      isOpen: true,
      title: "EXCLUIR UM MOTORISTA",
      message: `Você tem certeza que deseja remover o motorista ${motorista.nome}?`,
      onConfirm: () => {
        setIdMotoristaEmFoco(motorista.id); // Foca no ID antes de iniciar
        handleDeleteMotorista(index);
      },
      isDanger: true,
    });
  };

  const handleDeleteMotorista = async (index: number) => {
    if (!solicitacao || isUpdatingScale) return;
    setModalConfirm({ ...modalConfirm, isOpen: false });
    setIsUpdatingPassengerScale(true);

    try {
      const motoristasAtuais = [...(solicitacao.detalhes?.motoristas || [])];
      motoristasAtuais.splice(index - 1, 1);
      const listaRestante = motoristasAtuais.filter((m) => m?.id);

      const payloadMotoristas = {
        moto1: listaRestante[0] || null,
        moto2: listaRestante[1] || null,
        moto3: listaRestante[2] || null,
      };

      const motoristaParaDeletar =
        solicitacao.detalhes?.motoristas?.[index - 1];
      const idDeletado = motoristaParaDeletar?.id;
      setIdMotoristaEmFoco(String(idDeletado));

      const resp = await AnttServiceManager.alterarViagemParcial(
        solicitacao.placa,
        solicitacao.numSolicitacao,
        { motoristas: payloadMotoristas },
      );

      if (resp.success && resp.data) {
        sincronizarDadosViagem(resp.data);
        toast.success("Motorista removido com sucesso!");
      } else {
        // --- TRATAMENTO AMIGÁVEL PARA ERRO DE NEGÓCIO/500 ---
        let msg = resp.error || "Erro ao remover motorista.";

        if (resp.code === "ANTT_AUTH_ERROR" || resp.error?.includes("500")) {
          msg =
            "Senha da ANTT inválida ou expirada. Verifique suas configurações.";
        }

        toast.error(msg, {
          id: "delete-moto-antt-error",
          duration: 6000,
          icon: "🔐",
        });
      }
    } catch (error: any) {
      // --- TRATAMENTO AMIGÁVEL PARA ERRO DE REDE/CATCH ---
      console.error("Erro na exclusão de motorista:", error);

      const isAuthError =
        error.response?.status === 500 || error.message?.includes("500");
      const msg = isAuthError
        ? "Falha de autenticação no portal ANTT. Verifique sua senha."
        : "Erro de conexão ao tentar remover o motorista.";

      toast.error(msg, { icon: isAuthError ? "🔐" : "🚫" });
    } finally {
      setIsUpdatingPassengerScale(false);
      setIdMotoristaEmFoco(null);
    }
  };

  const adicionarPassageirosEstadoLocal = (novosItens: PassengerResponse[]) => {
    setPassageirosAPI((prev) => {
      // 1. Usamos um Map para garantir unicidade pelo idAntt
      const mapa = new Map();

      // 2. Mantemos os atuais
      prev.forEach((p) => {
        if (p.idAntt) mapa.set(p.idAntt, p);
      });

      // 3. Sobrescrevemos ou adicionamos os novos vindos do backend
      novosItens.forEach((novo) => {
        if (novo.idAntt) mapa.set(novo.idAntt, novo);
      });

      // 4. Convertemos de volta para array e ordenamos por nome
      return Array.from(mapa.values()).sort((a, b) =>
        a.nome.localeCompare(b.nome, "pt-BR", { sensitivity: "base" }),
      );
    });
  };

  const handleAddPassenger = async () => {
    if (!newPassenger.nome || !newPassenger.numeroDoc) {
      return toast.error("Nome e Documento são obrigatórios.");
    }

    if (!solicitacao) return;

    // 1. Validação de Proporção (ANTT)
    if (newPassenger.criancaColo?.toUpperCase() === "SIM") {
      const listaProjetada = [...passageirosAPI, newPassenger];
      const resultado = validarProporcaoCriancasColo(listaProjetada);

      if (!resultado.isValid) {
        toast.error(resultado.message, {
          icon: "🚫",
          style: { fontSize: "10px", fontWeight: "bold" },
        });
        return;
      }
    }

    const loadingToast = toast.loading("Enviando para ANTT...");

    try {
      const payload = {
        placa: solicitacao.placa,
        numSolicitacao: solicitacao.numSolicitacao,
        passageiros: [newPassenger],
      };
      setIsAddNewPassenger(true);
      const res = await AnttServiceManager.digitalizar(payload, 0, false);

      if (!res.success) {
        let icon =
          res.error.includes("crédit") || res.error.includes("saldo")
            ? "🔐"
            : undefined;
        toast.error(res.error || "Erro de comunicação.", {
          icon,
          id: loadingToast,
        });
        return;
      }

      const { addItens, notAddItens } = res.data;

      // 2. Processamos os SUCESSOS
      if (addItens && addItens.length > 0) {
        // Se foi apenas 1, mensagem simples. Se foram vários, mostra a contagem.
        const msgSucesso =
          addItens.length === 1
            ? "Passageiro adicionado!"
            : `${addItens.length} passageiros atualizados!`;

        toast.success(msgSucesso, { id: loadingToast });

        // Chamada atualizada para lidar com a lista
        adicionarPassageirosEstadoLocal(addItens);
        setIsAddNewPassenger(false);

        // Limpeza do Modal
        setIsModalOpenAddPassenger(false);
        setNewPassenger({
          idAntt: "",
          nome: "",
          situacao: "Brasileiro Maior",
          tipoDoc: "Carteira de Identidade",
          orgao: "SSP",
          numeroDoc: "",
          criancaColo: "NAO",
          telefone: "",
        });
      }

      // 3. Processamos os ERROS (NotAddItens)
      if (notAddItens && notAddItens.length > 0) {
        // Remove o loading toast para mostrar os erros individuais ou um erro geral
        toast.dismiss(loadingToast);

        notAddItens.forEach((item: any) => {
          toast.error(
            `Falha ao adicionar ${item.nome}: ${item.error || "Erro na ANTT"}`,
            {
              duration: 6000,
            },
          );
        });
      }
    } catch (err: any) {
      toast.error("Erro inesperado no processamento.", { id: loadingToast });
      console.error(err);
    } finally {
      setIsAddNewPassenger(false);
    }
  };

  const handleUpdatePassenger = async () => {
    if (!solicitacao) return;
    if (!anttIdUpdating) {
      toast.error("Código do passageiro para alterar não foi informado.");
      return;
    }

    const passageirosRestantes = passageirosAPI.filter(
      (passenger) => passenger.idAntt !== anttIdUpdating,
    );
    const listaProjetada = [...passageirosRestantes, newPassenger];

    if (newPassenger.criancaColo?.toUpperCase() === "SIM") {
      const resultado = validarProporcaoCriancasColo(listaProjetada);
      if (!resultado.isValid) {
        toast.error(
          `Ação bloqueada: Ficariam ${resultado.detalhes.pagantes} acompanhantes para ${resultado.detalhes.criancasColo} crianças de colo.`,
          { icon: "🚫", style: { fontSize: "10px", fontWeight: "bold" } },
        );
        return;
      }
    }

    const loadingToast = toast.loading("Sincronizando com ANTT...");

    try {
      const payload = {
        placa: solicitacao.placa,
        numSolicitacao: solicitacao.numSolicitacao,
        deletedPassenger: anttIdUpdating,
        passageiro: newPassenger,
      };

      setIsUpdatingPassenger(true);
      const res = await AnttServiceManager.updatePassenger(payload);

      if (!res.success) {
        let icon =
          res.error.includes("crédit") || res.error.includes("saldo")
            ? "🔐"
            : undefined;
        toast.error(res.error || "Erro de comunicação com o servidor.", {
          icon,
          id: loadingToast,
        });
        resetarEstadoModalToUpdate();
        return;
      }

      // --- SUCESSO: ATUALIZAÇÃO LOCAL ---
      if (res.data) {
        toast.success("Passageiro atualizado com sucesso!", {
          id: loadingToast,
        });

        // Atualiza o estado local sem disparar nova requisição HTTP
        atualizarEstadoLocalPassageiros(res.data, anttIdUpdating);

        resetarEstadoModalToUpdate();
      } else {
        toast.error("A ANTT processou, mas os dados estão ausentes.", {
          id: loadingToast,
        });
        resetarEstadoModalToUpdate();
      }
    } catch (err: any) {
      console.error("[UPDATE_ERROR]", err);
      toast.error("Erro inesperado no processamento.", { id: loadingToast });
      resetarEstadoModalToUpdate();
    } finally {
      setIsUpdatingPassenger(false);
    }
  };
  /**
   * Função Auxiliar para garantir que todos os estados do modal
   * sejam limpos simultaneamente, evitando travamentos de UI.
   */
  const resetarEstadoModalToUpdate = () => {
    setIsModalOpenUpdatePassenger(false);
    setIsUpdatingPassenger(false);
    setNewPassenger({
      idAntt: "",
      nome: "",
      situacao: "Brasileiro Maior",
      tipoDoc: "Carteira de Identidade",
      orgao: "SSP",
      numeroDoc: "",
      criancaColo: "NAO",
      telefone: "",
    });
  };

  /**
   * TESTE 4: Altera apenas a Quantidade de Passageiros
   */
  const handleUpdateQtdPessoas = async (novaQtd: number): Promise<void> => {
    if (!solicitacao) return;
    setIsUpdatingPassengerDtInicial(true);

    try {
      const resp = await AnttServiceManager.alterarViagemParcial(
        solicitacao.placa,
        solicitacao.numSolicitacao,
        {
          qtdPessoas: novaQtd,
        },
      );

      if (resp.success && resp.data) {
        sincronizarDadosViagem(resp.data);
        toast.success(`Capacidade atualizada para ${novaQtd} pessoas!`);
      } else {
        // --- TRATAMENTO CONFORME PADRÃO DELETE MOTORISTA ---
        let msg = resp.error || "A ANTT não permitiu alterar a quantidade.";

        const isAuthError =
          resp.code === "ANTT_AUTH_ERROR" || String(resp.code).includes("500");

        if (isAuthError) {
          msg =
            "Senha da ANTT inválida ou expirada. Verifique suas configurações.";
        }

        let icon =
          resp.error.includes("crédit") || resp.error.includes("saldo")
            ? "🔐"
            : undefined;

        toast.error(msg, {
          id: "update-pass-antt-error",
          duration: 6000,
          icon: isAuthError || icon ? "🔐" : undefined,
        });
      }
    } catch (error: any) {
      console.error("Erro na atualização de passageiros:", error);
      const isAuthError =
        error.response?.status === 500 || error.message?.includes("500");
      const msg = isAuthError
        ? "Falha de autenticação no portal ANTT. Verifique sua senha."
        : "Erro na comunicação para atualizar passageiros.";

      toast.error(msg, { icon: isAuthError ? "🔐" : "🚫" });
    } finally {
      setIsUpdatingPassengerDtInicial(false);
    }
  };
  const handleIndexConfirm = (solicitacaoEscolhida: SolicitacaoResponse) => {
    // 1. Atualiza o estado local IMEDIATAMENTE
    // Isso faz a tela trocar os dados sem precisar de API ou Refresh
    setSolicitacao(solicitacaoEscolhida);

    // 2. Atualiza a URL de forma silenciosa
    // O 'replace: true' evita que o usuário tenha que clicar
    // duas vezes em "voltar" para sair da página.
    navigate(`/details/${solicitacaoEscolhida.numSolicitacao}`, {
      replace: true,
    });
  };

  const sincronizarDadosViagem = (viagemAtualizada: SolicitacaoResponse) => {
    // 1. Atualiza o Estado Local do Componente (Reflete no Card e Detalhes)
    setSolicitacao(viagemAtualizada);

    // 2. Atualiza o LocalStorage (Reflete no Dashboard/Listagem Geral)
    const storageKey = `${user?.cnpj}_dash_last_results`;
    const savedResults = localStorage.getItem(storageKey);

    if (savedResults) {
      const results: SolicitacaoResponse[] = JSON.parse(savedResults);
      const novosResultados = results.map((r) =>
        r.numSolicitacao === viagemAtualizada.numSolicitacao &&
        r.placa === viagemAtualizada.placa
          ? viagemAtualizada
          : r,
      );
      localStorage.setItem(storageKey, JSON.stringify(novosResultados));
    }
  };

  const handleUpdateDataHora = async (dados: {
    dtInicio: string;
    hrInicio: string;
  }): Promise<void> => {
    if (!solicitacao) return;
    try {
      const resp = await AnttServiceManager.alterarViagemParcial(
        solicitacao.placa,
        solicitacao.numSolicitacao,
        {
          dtInicio: dados.dtInicio,
          hrInicio: dados.hrInicio,
        },
      );
      if (resp.success && resp.data) {
        sincronizarDadosViagem(resp.data);
        toast.success("Cronograma de viagem atualizado!");
      } else {
        // --- TRATAMENTO CONFORME PADRÃO DELETE MOTORISTA ---
        let msg = resp.error || "A ANTT recusou a alteração de data/hora.";

        const isAuthError =
          resp.code === "ANTT_AUTH_ERROR" || String(resp.code).includes("500");

        if (isAuthError) {
          msg =
            "Senha da ANTT inválida ou expirada. Verifique suas configurações.";
        }

        let icon =
          resp.error.includes("crédit") || resp.error.includes("saldo")
            ? "🔐"
            : undefined;

        toast.error(msg, {
          id: "update-cron-antt-error",
          duration: 6000,
          icon: isAuthError || icon ? "🔐" : undefined,
        });
      }
    } catch (error: any) {
      console.error("Erro ao atualizar cronograma:", error);
      const isAuthError =
        error.response?.status === 500 || error.message?.includes("500");
      const msg = isAuthError
        ? "Falha de autenticação no portal ANTT. Verifique sua senha."
        : "Erro ao processar alteração de horário.";
      let icon =
        error.includes("crédit") || error.includes("saldo") ? "🔐" : undefined;
      toast.error(msg, { icon: isAuthError || icon ? "🔐" : "🚫" });
    }
  };

  const handleLoadSolicitacaoDestino = () => {
    if (dadosTransferencia) {
      setIsDecisionOpen(false);

      // --- LÓGICA DE SINCRONIZAÇÃO DO LOCALSTORAGE ---
      try {
        const storageKey = `${user?.cnpj}_dash_last_results`;
        const savedData = localStorage.getItem(storageKey);

        // Converte os dados existentes ou cria um array vazio
        let listaSolicitacoes = savedData ? JSON.parse(savedData) : [];

        // Verifica se a solicitação que estamos recebendo já existe na lista
        const existe = listaSolicitacoes.some(
          (s: SolicitacaoResponse) =>
            s.numSolicitacao === dadosTransferencia.numSolicitacao,
        );

        // Se não encontrar, acrescenta a nova solicitação à lista
        if (!existe) {
          listaSolicitacoes.push(dadosTransferencia);
          localStorage.setItem(storageKey, JSON.stringify(listaSolicitacoes));
        }
      } catch (error) {
        console.error("Erro ao atualizar localStorage no Switch:", error);
      }
      // -----------------------------------------------

      // 1. Atualiza o estado local
      setSolicitacao(dadosTransferencia);

      // 2. Altera a URL no navegador
      navigate(`/details/${dadosTransferencia.numSolicitacao}`, {
        replace: true,
      });
    }
  };

  const handleEmitirViagem = async (
    solicitacao: SolicitacaoResponse | null,
  ): Promise<void> => {
    if (!solicitacao) {
      toast.error("Nenhum solicitação encontrada.");
      return;
    }

    if (!solicitacao?.placa || !solicitacao?.numSolicitacao) {
      toast.error("Placa ou número da solicitação não informado");
      return;
    }

    const loadingToast = toast.loading("Emitindo viagem");
    try {
      const response = await AnttServiceManager.emitirViagem(
        solicitacao.placa,
        solicitacao.numSolicitacao,
      );
      if (response.success && response.data) {
        // Aqui você checa o que o servidor respondeu sobre a emissão
        if (response.data.success) {
          sincronizarDadosViagem({ ...solicitacao, situacao: "emitida" });
          toast.success("Viagem emitida", { id: loadingToast });
        }
      } else {
        toast.error(
          `Não foi possível emitir a solicitação: ${response.error}`,
          { id: loadingToast },
        );
      }
    } catch (error) {
      toast.error(`Erro inesperado no processamento: ${error}`, {
        id: loadingToast,
      });
    }
  };

  return {
    user,
    solicitacao,
    passageirosAPI,
    loadingPassageiros,
    isDeleting,
    isUpdatingPassenger,
    anttIdUpdating,
    searchPassageiro,
    menuOpen,
    isModalOpenAddPassenger,
    isModalOpenUpdatePassenger,
    isTransferModalOpen,
    isDecisionOpen,
    dadosTransferencia,
    isModalIndexSoliOpen,
    progresso,
    isUpdatingScale,
    isUpdatingDtInicial,
    listaGlobalMotoristas,
    foiBuscadoMotoristas,
    isCarregandoMotoristas,
    isPendente,
    isEmitida,
    idMotoristaEmFoco,
    filteredPassageiros,
    stats,
    modalConfirm,
    newPassenger,
    numSolicitacao,
    menuRef,
    modalEmitirSoliConfirm,
    isAddNewDriver,
    isAddNewPassenger,

    setModalEmitirSoliConfirm,
    setSolicitacao,
    navigate,
    setPassageirosAPI,
    setLoadingPassageiros,
    setIsDeleting,
    setIsUpdatingPassenger,
    setAnttIdUpdating,
    setSearchPassageiro,
    setMenuOpen,
    setIsModalOpenAddPassenger,
    setIsModalOpenUpdatePassenger,
    setIsTransferModalOpen,
    setIsDecisionOpen,
    setDadosTransferencia,
    setIsModalIndexSoliOpen,
    setProgresso,
    setIsUpdatingPassengerScale,
    setIsUpdatingPassengerDtInicial,
    setListaGlobalMotoristas,
    setFoiBuscadoMotoristas,
    setIsCarregandoMotoristas,
    handleUpdateDataHora,
    sincronizarDadosViagem,
    handleIndexConfirm,
    handleUpdateQtdPessoas,
    resetarEstadoModalToUpdate,
    handleUpdatePassenger,
    validarProporcaoCriancasColo,
    handleAddPassenger,
    adicionarPassageirosEstadoLocal,
    handleDeleteMotorista,
    handleOpenExcluirMotorista,
    handleUpdateMotorista,
    setIdMotoristaEmFoco,
    handleLimparTudo,
    iniciarAcompanhamento,
    handleExcluirPassageiro,
    executeLimparTudo,
    executeExcluirPassageiro,
    atualizarEstadoLocalPassageiros,
    handleExportCSVFromModel,
    handleSucessoTransferencia,
    handleExportPDF,
    fetchPassageiros,
    setModalConfirm,
    setNewPassenger,
    buscarMotoristasUmaVez,
    handleLoadSolicitacaoDestino,
    handleEmitirViagem,
  };
};
