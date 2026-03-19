import { LuTimer, LuTruck, LuUsers } from "react-icons/lu";

interface CardResumeProps {
  totalKm: number;
  totalPassageiros: number; // Nova prop adicionada
  resumo: { origem: string; destino: string; tempoFormatado: string } | null;
}

export function CardResume({
  totalKm,
  resumo,
  totalPassageiros,
}: CardResumeProps) {
  return (
    <div className="bg-blue-600 px-2.5 py-2 rounded-xl shadow-2xl border border-blue-400/30 flex items-center gap-1">
      {/* DISTÂNCIA */}
      <div className="flex items-center gap-1">
        <LuTruck size={14} className="text-blue-100 opacity-70" />
        <p className="text-[12px] font-black leading-none">
          {totalKm.toFixed(0)}
          <span className="text-[9px] ml-0.5">KM</span>
        </p>
      </div>

      {/* DIVISOR */}
      <div className="h-4 w-px bg-blue-400/30" />

      {/* PASSAGEIROS (Novo campo) */}
      <div className="flex items-center gap-1">
        <LuUsers size={14} className="text-blue-100 opacity-70" />
        <p className="text-[12px] font-black leading-none">
          {totalPassageiros}
          <span className="text-[9px] ml-0.5 uppercase">Pass.</span>
        </p>
      </div>

      {/* DIVISOR */}
      <div className="h-4 w-px bg-blue-400/30" />

      {/* TEMPO */}
      <div className="flex items-center gap-1">
        <LuTimer size={14} className="text-blue-100 opacity-70" />
        <p className="text-[12px] font-black leading-none whitespace-nowrap uppercase">
          {resumo?.tempoFormatado}
        </p>
      </div>
    </div>
  );
}
