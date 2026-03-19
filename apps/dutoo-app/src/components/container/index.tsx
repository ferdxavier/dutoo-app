import React, { type ReactNode } from "react";
import { useHealth } from "./../../contexts/HealthContext";
import { toast } from "react-hot-toast";

interface ContainerProps {
  children: ReactNode;
}

export function Container({ children }: ContainerProps) {
  const { isBrowserOnline, apiStatus, diagnostic, checkHealth } = useHealth();

  // Função para o botão "Tentar Reconectar"
  const handleManualCheck = async () => {
    // Usamos o .promise do hot-toast para dar feedback visual da tentativa
    await toast.promise(
      checkHealth(),
      {
        loading: "Verificando conexão...",
        success: "Sincronizado com sucesso!",
        error: (_err) => `Ainda offline: ${diagnostic || "Erro desconhecido"}`,
      },
      { id: "health-manual-check" }, // ID fixo evita duplicidade
    );
  };

  // CENÁRIO A: Dispositivo Offline (Sinal de rede caiu)
  if (!isBrowserOnline) {
    return (
      <div style={errorOverlayStyle}>
        <div style={iconStyle}>📡</div>
        <h1 style={titleStyle}>Sem Conexão</h1>
        <p style={textStyle}>
          Parece que seu dispositivo perdeu o sinal de internet.
        </p>
        <div style={statusBadgeStyle}>Verifique seu Wi-Fi ou dados móveis</div>
        <small style={diagStyle}>{diagnostic}</small>
      </div>
    );
  }

  // CENÁRIO B: Backend Offline (Rede Interna / Cloudflare / Server Down)
  if (apiStatus === "offline") {
    return (
      <div style={errorOverlayStyle}>
        <div style={iconStyle}>⚠️</div>
        <h1 style={titleStyle}>Sistema Indisponível</h1>
        <p style={textStyle}>Não conseguimos nos comunicar com o servidor.</p>
        <div style={statusBadgeStyle}>
          <span style={{ color: "#ff4d4d", marginRight: "8px" }}>●</span>
          {diagnostic}
        </div>
        <button
          onClick={handleManualCheck}
          style={buttonStyle}
          onMouseOver={(e) =>
            (e.currentTarget.style.backgroundColor = "#2563eb")
          }
          onMouseOut={(e) =>
            (e.currentTarget.style.backgroundColor = "#3b82f6")
          }
        >
          Tentar Reconectar Agora
        </button>
      </div>
    );
  }

  // CENÁRIO C: Tudo OK ou Check Inicial
  return (
    <>
      {/* Loading sutil para a primeira carga do sistema */}
      {apiStatus === "loading" && (
        <div style={loadingOverlayStyle}>
          <div className="spinner-dot" />
          <span style={{ fontWeight: 500 }}>
            Validando acesso ao servidor...
          </span>
        </div>
      )}
      <div className="p-4 sm:p-8 max-w-7xl mx-auto">
        {/* Renderiza a aplicação apenas se passar pelos filtros acima */}
        {children}
      </div>
    </>
  );
}

// --- Estilos Consolidados (CSS-in-JS) ---

const errorOverlayStyle: React.CSSProperties = {
  height: "100vh",
  width: "100vw",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  textAlign: "center",
  padding: "20px",
  backgroundColor: "#0f1115",
  color: "#e2e8f0",
  fontFamily: "system-ui, -apple-system, sans-serif",
  position: "fixed",
  top: 0,
  left: 0,
  zIndex: 9999,
};

const titleStyle: React.CSSProperties = {
  fontSize: "2rem",
  marginBottom: "10px",
  fontWeight: 700,
  letterSpacing: "-0.025em",
};

const textStyle: React.CSSProperties = {
  fontSize: "1.1rem",
  color: "#94a3b8",
  marginBottom: "20px",
  maxWidth: "400px",
};

const diagStyle: React.CSSProperties = {
  marginTop: "30px",
  color: "#475569",
  fontSize: "0.85rem",
  fontStyle: "italic",
};

const iconStyle: React.CSSProperties = {
  fontSize: "4rem",
  marginBottom: "20px",
  filter: "drop-shadow(0 0 15px rgba(59, 130, 246, 0.3))",
};

const statusBadgeStyle: React.CSSProperties = {
  padding: "10px 20px",
  backgroundColor: "#1e293b",
  borderRadius: "50px",
  fontSize: "0.95rem",
  border: "1px solid #334155",
  marginBottom: "25px",
  display: "flex",
  alignItems: "center",
  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
};

const buttonStyle: React.CSSProperties = {
  padding: "14px 28px",
  cursor: "pointer",
  borderRadius: "10px",
  border: "none",
  backgroundColor: "#3b82f6",
  color: "white",
  fontWeight: 600,
  fontSize: "1rem",
  transition: "all 0.2s ease",
  boxShadow: "0 10px 15px -3px rgba(59, 130, 246, 0.3)",
};

const loadingOverlayStyle: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  backgroundColor: "#0f1115",
  display: "flex",
  flexDirection: "column",
  gap: "20px",
  alignItems: "center",
  justifyContent: "center",
  color: "white",
  zIndex: 10000,
};
