import { LuArrowLeft, LuArrowRight } from "react-icons/lu";
import { useNavigate } from "react-router-dom";

interface NavigationHeaderProps {
  // Configuração do botão Voltar
  backRoute?: string;
  backLabel?: string;

  // Configuração do botão Avançar
  nextRoute?: string;
  nextLabel?: string;
  showNext?: boolean; // Condicional extra (ex: status === 'PENDENTE')
}

export function NavigationHeader({
  backRoute,
  backLabel = "Voltar",
  nextRoute,
  nextLabel = "Avançar",
  showNext = true,
}: NavigationHeaderProps) {
  const navigate = useNavigate();

  return (
    <div className="flex justify-between items-center w-full mb-6">
      {/* Lado Esquerdo: Retroceder */}
      {backRoute ? (
        <button
          onClick={() => navigate(backRoute)}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-800 transition-colors group"
        >
          <LuArrowLeft
            size={16}
            className="group-hover:-translate-x-1 transition-transform"
          />
          <span className="text-[10px] font-black uppercase tracking-widest">
            {backLabel}
          </span>
        </button>
      ) : (
        <div /> // Spacer para manter o alinhamento justify-between
      )}

      {/* Lado Direito: Avançar */}
      {nextRoute && showNext ? (
        <button
          onClick={() => navigate(nextRoute)}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-800 transition-colors group"
        >
          <span className="text-[10px] font-black uppercase tracking-widest">
            {nextLabel}
          </span>
          <LuArrowRight
            size={16}
            className="group-hover:translate-x-1 transition-transform"
          />
        </button>
      ) : (
        <div /> // Spacer
      )}
    </div>
  );
}
