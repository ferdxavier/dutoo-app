import type { ProcessType, StatusProgresso } from "@dutoo/core";
import React from "react";

interface ProgressProps {
  progresso: StatusProgresso | null;
}

const BarraProgressoANTT: React.FC<ProgressProps> = ({ progresso }) => {
  if (
    !progresso ||
    !progresso.porcentagem ||
    progresso.status === "not_found" ||
    progresso.vida === "inexistente" ||
    // AJUSTE AQUI: Só some se for VELHA E não estiver mais processando
    (progresso.vida === "VELHA" && progresso.status !== "processando")
  ) {
    return null;
  }

  const isConcluido = progresso.status === "concluido";
  const isErro = progresso.status === "erro";

  // Função para definir o texto de forma inteligente
  const getLabel = () => {
    if (isErro) return "❌ Falha na sincronização";

    // Se concluiu a limpeza mas ainda vai adicionar (ou está no meio da troca)
    if (isConcluido && progresso.processId === "REMOVE_PASSENGER") {
      return "🧹 Limpeza concluída, preparando adição...";
    }

    // Se concluiu tudo (última etapa)
    if (isConcluido && progresso.processId === "ADD_PASSENGER") {
      return "✨ Viagem atualizada com sucesso!";
    }

    // Labels durante o processamento
    const labels: Record<ProcessType, string> = {
      REMOVE_PASSENGER: "Removendo passageiros antigos...",
      ADD_PASSENGER: "Adicionando novos passageiros...",
      SYNC_DATA: "Sincronizando dados com ANTT...",
    };

    return labels[progresso.processId] || "Processando...";
  };

  // Função para definir a cor da barra dependendo do processo
  const getBarColor = () => {
    if (isErro) return "bg-red-500";
    if (isConcluido) return "bg-green-500";

    // Cor laranja para remoção e azul para adição ajuda o usuário a distinguir as fases
    return progresso.processId === "REMOVE_PASSENGER"
      ? "bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.4)]"
      : "bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]";
  };

  return (
    <div className="w-full bg-gray-50 border-b border-gray-200 p-2 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-500">
      <div className="flex justify-between items-center mb-1 px-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-600 flex items-center gap-2">
          {/* Adicionamos um pequeno spinner se estiver processando */}
          {!isConcluido && !isErro && (
            <div className="w-2 h-2 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          )}
          {getLabel()}
        </span>
        <span className="text-[10px] font-mono font-bold text-slate-500">
          {progresso.processados} / {progresso.total} ({progresso.porcentagem})
        </span>
      </div>

      {/* Container da Barra */}
      <div className="relative w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-700 ease-in-out rounded-full ${getBarColor()}`}
          style={{ width: progresso.porcentagem }}
        />

        {/* Efeito de brilho/pulsação para indicar atividade */}
        {!isConcluido && !isErro && (
          <div className="absolute top-0 bottom-0 left-0 right-0 animate-pulse bg-white/10" />
        )}
      </div>
    </div>
  );
};

export default BarraProgressoANTT;
