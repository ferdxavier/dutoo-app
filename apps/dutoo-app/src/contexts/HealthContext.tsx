import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import api from "../services/api/apiREST/apiClient";

interface HealthContextData {
  isBrowserOnline: boolean; // Internet do dispositivo (4G/Wi-Fi)
  apiStatus: "loading" | "online" | "offline";
  diagnostic: string;
  checkHealth: () => Promise<void>;
}

const HealthContext = createContext<HealthContextData>({} as HealthContextData);

export const HealthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [isBrowserOnline, setIsBrowserOnline] = useState<boolean>(
    navigator.onLine,
  );
  const [apiStatus, setApiStatus] = useState<"loading" | "online" | "offline">(
    "loading",
  );
  const [diagnostic, setDiagnostic] = useState<string>(
    "Iniciando verificação...",
  );

  // Sua função integrada ao Context
  const checkHealth = async () => {
    try {
      // Simulando sua chamada: const response = await api.get("/health", { timeout: 5000 });
      // Aqui usamos sua lógica de tratamento:
      const response = await api.get("/health", { timeout: 5000 }); // 'api' deve ser seu axios instance
      const isOnline = response.data && response.data.status === "online";

      setApiStatus(isOnline ? "online" : "offline");
      setDiagnostic(isOnline ? "Conectado e Operacional" : "Sistema Instável");
    } catch (error: any) {
      const code = error.response?.status || error.code;
      let diag = "Erro de conexão";

      if (code === 521) diag = "Backend Offline (Server Down)";
      if (code === "ECONNABORTED") diag = "Timeout (5s excedido)";
      if (!navigator.onLine) diag = "Sem conexão com a internet";

      setApiStatus("offline");
      setDiagnostic(diag);
    }
  };

  useEffect(() => {
    const handleStatusChange = () => setIsBrowserOnline(navigator.onLine);
    window.addEventListener("online", handleStatusChange);
    window.addEventListener("offline", handleStatusChange);

    checkHealth();
    const interval = setInterval(checkHealth, 10000); // Polling a cada 10s

    return () => {
      window.removeEventListener("online", handleStatusChange);
      window.removeEventListener("offline", handleStatusChange);
      clearInterval(interval);
    };
  }, []);

  return (
    <HealthContext.Provider
      value={{ isBrowserOnline, apiStatus, diagnostic, checkHealth }}
    >
      {children}
    </HealthContext.Provider>
  );
};

export const useHealth = () => useContext(HealthContext);
