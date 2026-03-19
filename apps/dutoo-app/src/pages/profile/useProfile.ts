import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useAuth } from "../../contexts/AuthContext";
import AnttServiceManager from "../../services/api/AnttServiceManager";
// Importação do Core
import {
  UserUpdateSchema,
  type UserResponseToFrontend,
  type UserUpdateRequest,
} from "@dutoo/core";
import { forceRefreshSession } from "../../lib/pocketbase";
import GeneralServiceManager from "../../services/api/GeneralServiceManager";

export interface UserRecord extends UserResponseToFrontend {
  anttpw: string;
}

export const useProfile = () => {
  const [placas, setPlacas] = useState<string[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const { user, refreshUserData } = useAuth();
  const [formData, setFormData] = useState<UserRecord | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [newPlaca, setNewPlaca] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [isPassModalOpen, setIsPassModalOpen] = useState(false);
  const [passData, setPassData] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const [isTestingModalOpen, setIsTestingModalOpen] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [testData, setTestData] = useState({ placa: "", senha: "" });

  const profileSteps = [
    {
      target: ".tour-senha-antt",
      content:
        "FUNDAMENTAL: Insira aqui sua senha do portal ANTT. Sem ela, o sistema não consegue sincronizar suas viagens oficiais.",
      placement: "bottom" as const,
      disableBeacon: true,
    },
    {
      target: ".tour-senha-app",
      content:
        "Aqui você gerencia a senha de acesso a este aplicativo (Dutoo).",
      placement: "bottom" as const,
    },
    {
      target: ".tour-frota-placas",
      content:
        "OBRIGATÓRIO: Cadastre as placas da sua frota. O sistema monitora apenas os veículos listados aqui. Você pode digitar ou clicar em 'Sincronizar' para buscar automaticamente.",
      placement: "top" as const,
    },
    {
      target: ".tour-salvar-perfil",
      content:
        "Após alterar sua senha ANTT ou placas, não esqueça de salvar para aplicar as mudanças.",
      placement: "top" as const,
    },
  ];

  const fetchPlacas = async (
    placa: string,
    anttpw?: string,
  ): Promise<string[]> => {
    if (!user) return [];
    try {
      const response = await AnttServiceManager.placasRecentes(placa, anttpw);
      if (response.success && response.data) {
        setPlacas(response.data);
        return response.data;
      }
      throw new Error(response.error || "Credenciais inválidas!");
    } catch (e: any) {
      throw new Error(e.message);
    }
  };

  /**
   * ATUALIZADO: Agora usa Zod para validar antes do Diff
   */
  const updateUser = async (data: any) => {
    if (!user?.id) return { success: false, error: "Não autenticado" };
    setIsUpdating(true);

    try {
      // 1. Sanitização para o Zod (evita o erro de array null)
      const sanitizedData = {
        ...data,
        placas: data.placas ?? [],
      };

      // 2. Validação Zod
      const validation = UserUpdateSchema.safeParse(sanitizedData);
      if (!validation.success) {
        throw new Error(validation.error.issues[0].message);
      }

      const validatedData = validation.data;
      const payload: UserUpdateRequest = {};

      // 3. Diff de Campos Simples
      const fields = ["name", "razao", "fantasia", "telefone"] as const;
      fields.forEach((field) => {
        if (
          validatedData[field] !== undefined &&
          validatedData[field] !== (user as any)[field]
        ) {
          (payload as any)[field] = validatedData[field];
        }
      });

      // 4. Diff de Placas
      const novasPlacas = validatedData.placas || [];
      const placasOriginais = user.placas || [];
      if (
        JSON.stringify([...novasPlacas].sort()) !==
        JSON.stringify([...placasOriginais].sort())
      ) {
        payload.placas = novasPlacas;
      }

      // 5. Detectar mudança de senha (Sem RSA aqui!)
      const senhaNova = validatedData.anttpw?.trim();
      if (senhaNova && senhaNova !== user.anttpw) {
        if (senhaNova.length < 3) throw new Error("Senha ANTT muito curta.");
        payload.anttpw = senhaNova; // Enviamos puro, o Service protege
      }

      if (Object.keys(payload).length === 0) {
        toast.success("Nenhuma alteração para salvar.");
        return { success: true };
      }

      // 6. Chamada do Service
      const response = await GeneralServiceManager.updateUser(payload);

      if (response.success) {
        toast.success("Perfil atualizado!");

        // --- LÓGICA DE LIMPEZA CIRÚRGICA DO LOCALSTORAGE ---
        const novasPlacas = validatedData.placas || [];
        const cnpj = user?.cnpj;

        if (cnpj) {
          // 1. Limpa a lista de placas selecionadas no Dashboard
          const keySelectedPlacas = `${cnpj}_dash_placas`;
          const savedSelected = localStorage.getItem(keySelectedPlacas);
          if (savedSelected) {
            const selectedArr: string[] = JSON.parse(savedSelected);
            // Mantém apenas as placas que ainda existem na frota atualizada
            const filteredSelected = selectedArr.filter((p) =>
              novasPlacas.includes(p),
            );
            localStorage.setItem(
              keySelectedPlacas,
              JSON.stringify(filteredSelected),
            );
          }

          // 2. Limpa o cache de solicitações (Results)
          const keyResults = `${cnpj}_dash_last_results`;
          const savedResults = localStorage.getItem(keyResults);
          if (savedResults) {
            const resultsArr: any[] = JSON.parse(savedResults);
            // Remove solicitações de veículos que foram excluídos da frota
            const filteredResults = resultsArr.filter((res) =>
              novasPlacas.includes(res.placa),
            );
            localStorage.setItem(keyResults, JSON.stringify(filteredResults));
          }
        }
        // ---------------------------------------------------

        await refreshUserData();
      } else {
        toast.error(response.error || "Erro ao atualizar.");
      }

      return response;
    } catch (error: any) {
      toast.error(error.message);
      return { success: false, error: error.message };
    } finally {
      setIsUpdating(false);
    }
  };

  const canSync =
    (formData?.anttpw || user?.anttpw) &&
    formData?.placas &&
    formData.placas.length > 0;

  useEffect(() => {
    if (user) {
      setFormData({
        ...user,
        anttpw: "",
        placas: user.placas ?? [], // Garante consistência no estado inicial
      });
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev: any) => (prev ? { ...prev, [name]: value } : null));
  };

  const validateAndAddPlaca = (val: string) => {
    if (!formData) return;
    const clean = val
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
    const regex = /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/;
    if (!clean) return;
    if (!regex.test(clean)) {
      toast.error("Placa inválida");
      return;
    }
    setFormData((prev: any) => {
      if (!prev) return null;
      const placasAtuais = prev.placas || [];
      if (placasAtuais.includes(clean)) {
        toast.error("Placa já adicionada");
        return prev;
      }
      return { ...prev, placas: [...placasAtuais, clean] };
    });
    setNewPlaca("");
  };
  //OK
  const handleUpdateAppPassword = async (e: React.FormEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    // 1. Validações básicas
    if (passData.new.length < 8) return toast.error("Mínimo de 8 caracteres.");
    if (passData.new !== passData.confirm)
      return toast.error("Senhas não conferem.");

    setIsUpdatingPassword(true);
    const toastId = toast.loading("Atualizando senha...");

    try {
      // 2. Tenta atualizar a senha no Servidor (AnttServiceManager)
      const response = await GeneralServiceManager.updateAppPassword(
        passData.current,
        passData.new,
      );

      if (response.success) {
        // --- SUCESSO NA TROCA ---
        // Fechamos o modal e limpamos os campos imediatamente
        setIsPassModalOpen(false);
        setPassData({ current: "", new: "", confirm: "" });

        /**
         * 3. RENOVAÇÃO DA SESSÃO:
         * Chamamos a função da lib que tenta o authRefresh.
         * Se o PocketBase invalidou o token antigo devido à troca de senha,
         * o forceRefreshSession retornará false e o interceptor (afterSend)
         * limpará o Store, disparando o redirecionamento automático do AuthProvider.
         */
        const refresh = await forceRefreshSession();

        if (refresh.success) {
          toast.success("Senha alterada com sucesso!", { id: toastId });
        } else {
          // Se o refresh falhou, o AuthProvider já está cuidando do logout.
          // Apenas informamos o usuário do motivo.
          toast.success("Senha alterada! Refaça o login por segurança.", {
            id: toastId,
          });
        }
      } else {
        // Erro retornado pela API (ex: senha atual incorreta)
        toast.error(response.error || "Erro ao atualizar senha.", {
          id: toastId,
        });
      }
    } catch (error: any) {
      console.error("Erro crítico no handleUpdateAppPassword:", error);
      toast.error("Erro na comunicação com o servidor.", { id: toastId });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleSyncPlacas = async (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    const placaSemente = formData?.placas[0];
    if (!placaSemente) return toast.error("Adicione uma placa.");
    let senhaParaSincronizar =
      formData?.anttpw?.trim() !== "" ? formData.anttpw : undefined;

    setIsSyncing(true);
    try {
      toast.loading("Sincronizando...", { id: "sync" });
      const novasPlacas = await fetchPlacas(placaSemente, senhaParaSincronizar);
      if (novasPlacas.length > 0) {
        setFormData((prev: any) =>
          prev
            ? {
                ...prev,
                placas: Array.from(new Set([...prev.placas, ...novasPlacas])),
              }
            : null,
        );
        toast.success("Frota atualizada!", { id: "sync" });
      } else {
        toast.error("Nada novo.", { id: "sync" });
      }
    } catch (error) {
      toast.error(String(error), { id: "sync" });
    } finally {
      setIsSyncing(false);
    }
  };

  const openTestModal = () => {
    if (!formData) return;
    setTestData({
      placa: formData.placas?.[0] || "",
      senha: formData.anttpw || "",
    });
    setIsTestingModalOpen(true);
  };

  const handleRunTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsTestingConnection(true);
    const tid = toast.loading("Testando...");

    try {
      const resp = await AnttServiceManager.loginAnttTeste(
        testData.placa,
        testData.senha,
      );

      if (resp.success) {
        toast.success("Acesso OK!", { id: tid });

        // 1. Fecha o modal de teste
        setIsTestingModalOpen(false);

        // 2. Alimenta o input da ANTT com a senha recém testada
        setFormData((prev: any) =>
          prev ? { ...prev, anttpw: testData.senha } : null,
        );

        // 3. Dispara a sincronização de placas automaticamente
        // Usamos a senha do testData diretamente para não depender da velocidade do estado do React
        await executarSincronizacaoDireta(testData.placa, testData.senha);
      } else {
        toast.error(resp.error, { id: tid });
      }
    } catch (err: any) {
      toast.error("Erro de rede.", { id: tid });
    } finally {
      setIsTestingConnection(false);
    }
  };

  /**
   * Função auxiliar para rodar a sincronização logo após o sucesso do teste
   */
  const executarSincronizacaoDireta = async (
    placaSemente: string,
    senhaManual: string,
  ) => {
    setIsSyncing(true);
    const syncId = "sync_after_test";
    toast.loading("Sincronizando frota...", { id: syncId });

    try {
      const novasPlacas = await fetchPlacas(placaSemente, senhaManual);
      if (novasPlacas.length > 0) {
        setFormData((prev: any) =>
          prev
            ? {
                ...prev,
                placas: Array.from(
                  new Set([...(prev.placas || []), ...novasPlacas]),
                ),
              }
            : null,
        );
        toast.success("Frota sincronizada!", { id: syncId });
      } else {
        toast.error("Nenhuma placa nova encontrada.", { id: syncId });
      }
    } catch (error: any) {
      toast.error(`Sincronização falhou: ${error.message}`, { id: syncId });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleResetSenha = async () => {
    if (!formData?.email) return;
    setIsUpdatingPassword(true);
    try {
      const response = await GeneralServiceManager.forgotPassword(
        formData.email,
      );
      if (response.success)
        toast.success("E-mail enviado! Acesse seu email para prosseguir.");
    } catch {
      toast.error("Falha ao enviar.");
    } finally {
      setIsPassModalOpen(false);
      setIsUpdatingPassword(false);
    }
  };

  return {
    placas,
    fetchPlacas,
    updateUser,
    isUpdating,
    formData,
    handleChange,
    openTestModal,
    setIsPassModalOpen,
    canSync,
    isSyncing,
    handleSyncPlacas,
    setFormData,
    newPlaca,
    setNewPlaca,
    validateAndAddPlaca,
    isTestingModalOpen,
    handleRunTest,
    testData,
    setTestData,
    setIsTestingModalOpen,
    isTestingConnection,
    isPassModalOpen,
    handleUpdateAppPassword,
    profileSteps,
    isUpdatingPassword,
    passData,
    setPassData,
    handleResetSenha,
  };
};
