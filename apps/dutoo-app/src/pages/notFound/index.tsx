import { useNavigate } from "react-router-dom";
import { isAuthenticated } from "../../lib/pocketbase";

export function NotFound() {
  const navigate = useNavigate();

  const handleGoBack = () => {
    // Se estiver logado, volta para dashboard, se não, para o login
    if (isAuthenticated()) {
      navigate("/dashboard");
    } else {
      navigate("/");
    }
  };

  return (
    <div style={containerStyle}>
      <h1 style={titleStyle}>404</h1>
      <div style={dividerStyle} />
      <h2 style={subtitleStyle}>Página não encontrada</h2>
      <p style={textStyle}>
        Ops! O caminho que você tentou acessar não existe ou foi movido.
      </p>
      <button
        onClick={handleGoBack}
        style={buttonStyle}
        onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#2563eb")}
        onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#3b82f6")}
      >
        Voltar para o início
      </button>
    </div>
  );
}

// Estilos para manter a identidade visual do seu projeto
const containerStyle: React.CSSProperties = {
  height: "100vh",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "#0f1115",
  color: "#e2e8f0",
  fontFamily: "system-ui, sans-serif",
  textAlign: "center",
  padding: "20px",
};

const titleStyle: React.CSSProperties = {
  fontSize: "6rem",
  fontWeight: 800,
  margin: 0,
  color: "#3b82f6",
};
const subtitleStyle: React.CSSProperties = {
  fontSize: "1.5rem",
  marginBottom: "10px",
};
const textStyle: React.CSSProperties = {
  color: "#94a3b8",
  marginBottom: "30px",
  maxWidth: "400px",
};
const dividerStyle: React.CSSProperties = {
  width: "50px",
  height: "4px",
  backgroundColor: "#334155",
  margin: "20px 0",
};
const buttonStyle: React.CSSProperties = {
  padding: "12px 24px",
  borderRadius: "8px",
  border: "none",
  backgroundColor: "#3b82f6",
  color: "white",
  fontWeight: 600,
  cursor: "pointer",
  transition: "all 0.2s",
};
