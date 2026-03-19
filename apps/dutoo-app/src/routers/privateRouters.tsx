import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { isAuthenticated, pb } from "../lib/pocketbase";

interface PrivateRoutersProps {
  children: React.ReactNode;
}

export function PrivateRouters({ children }: PrivateRoutersProps) {
  // 1. O estado inicial já captura se o token de 7 dias é válido
  const [signed, setSigned] = useState(() => isAuthenticated());

  useEffect(() => {
    let isMounted = true;

    /**
     * 2. MONITORAMENTO ATIVO:
     * O AuthProvider vai disparar o onChange quando:
     * - O Realtime atualizar dados (token continua existindo).
     * - O token expirar (interceptor dá clear() e token some).
     */
    const unsubscribe = pb.authStore.onChange((token, model) => {
      if (!isMounted) return;

      // O check essencial: se não há token ou se o PocketBase diz que não é mais válido,
      // 'signed' vira false e o Navigate expulsa o usuário.
      const isNowAuthenticated = !!token && !!model && pb.authStore.isValid;

      setSigned(isNowAuthenticated);
    }, true); // Adicionamos 'true' para disparar imediatamente se necessário

    // Verificação de segurança extra ao montar
    if (!isAuthenticated()) {
      setSigned(false);
    }

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  /**
   * 3. REDIRECIONAMENTO:
   * Se o Realtime detectar falha de autenticação (401) no mobile
   * ou se os 7 dias passarem, este componente "limpa" a tela.
   */
  if (!signed) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
