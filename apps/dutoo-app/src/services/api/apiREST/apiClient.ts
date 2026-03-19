import axios from "axios";
import toast from "react-hot-toast";
import { pb } from "../../../lib/pocketbase";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3010",
  timeout: 300000, // Timeout global de 300s para operações ANTT
});

api.interceptors.request.use(
  (config) => {
    const user = pb.authStore.model as any;
    const token = pb.authStore.token;

    if (token && user) {
      // 1. CONFIGURAÇÃO DE HEADERS PADRÃO
      // Injetamos sempre o token e o ID. O backend validará as permissões.
      config.headers.Authorization = `Bearer ${token}`;
      config.headers["X-User-ID"] = user.id;

      // 2. Verificação de Expiração do Token (Opcional/Informativo)
      try {
        const base64Url = token.split(".")[1];
        if (base64Url) {
          const payload = JSON.parse(window.atob(base64Url));
          config.headers["X-Token-Expiry"] = payload.exp.toString();
        }
      } catch (e) {
        console.warn("[API] Falha ao extrair expiração do token");
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    // Se o backend retornar 401 ou 403, significa que o token expirou
    // ou que as credenciais (como senha ANTT) estão inválidas no servidor.
    if (status === 401 || status === 403) {
      // Evitamos deslogar se for um erro específico de negócio (opcional)
      // Mas para segurança padrão, limpamos o estado e voltamos ao login.
      toast.error("🚫 Sessão expirada ou acesso negado.");
      pb.authStore.clear();

      if (typeof window !== "undefined" && window.location.pathname !== "/") {
        window.location.href = "/";
      }
    }

    return Promise.reject(error);
  },
);

export default api;
