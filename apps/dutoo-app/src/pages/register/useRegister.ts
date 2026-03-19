// apps/dutoo-app/src/pages/register/useRegister.ts

import { UserCreateSchema } from "@dutoo/core";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import GeneralServiceManager from "../../services/api/GeneralServiceManager";

export const useRegister = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const [modal, setModal] = useState({
    show: false,
    type: "success" as "success" | "error",
    title: "",
    message: "",
  });

  const [formData, setFormData] = useState({
    name: "",
    telefone: "",
    cnpj: "",
    razao: "",
    fantasia: "",
    email: "",
    password: "",
    passwordConfirm: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Validação com Zod (Usa o .issues para evitar o erro de tipagem que você teve)
    const validation = UserCreateSchema.safeParse(formData);

    if (!validation.success) {
      const firstError = validation.error.issues[0];
      setModal({
        show: true,
        type: "error",
        title: "Dados Inválidos",
        message: firstError.message,
      });
      return;
    }

    // 2. Chamada ao Service (A criptografia acontece lá dentro agora)
    setIsSubmitting(true);

    // Passamos validation.data que já está sanitizado (CNPJ e Fone só números)
    const result = await GeneralServiceManager.registerUser(validation.data);

    setIsSubmitting(false);

    // 3. Resposta da UI
    if (result.success) {
      setModal({
        show: true,
        type: "success",
        title: "Sucesso!",
        message:
          "Sua conta foi pré-cadastrada. Verifique seu e-mail para ativar o acesso.",
      });
    } else {
      setModal({
        show: true,
        type: "error",
        title: "Falha no Cadastro",
        message: result.error || "Ocorreu um erro ao processar sua inscrição.",
      });
    }
  };

  const handleCloseModal = () => {
    setModal({ ...modal, show: false });
    if (modal.type === "success") {
      navigate("/");
    }
  };

  return {
    isSubmitting,
    modal,
    handleCloseModal,
    handleSubmit,
    formData,
    setFormData,
  };
};
