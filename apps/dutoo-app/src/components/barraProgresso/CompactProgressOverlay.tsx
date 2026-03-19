import type { StatusProgresso } from "@dutoo/core";
import React from "react";
import { LuCircleAlert, LuCircleCheck, LuLoader } from "react-icons/lu";

interface CompactProgressProps {
  progresso: StatusProgresso | null;
}

export const CompactProgressOverlay: React.FC<CompactProgressProps> = ({
  progresso,
}) => {
  if (!progresso || progresso.status === "not_found") return null;

  const isConcluido = progresso.status === "concluido";
  const isErro = progresso.status === "erro";
  const corBase = isErro
    ? "text-red-500"
    : isConcluido
      ? "text-emerald-500"
      : "text-blue-500";
  const bgBarra = isErro
    ? "bg-red-500"
    : isConcluido
      ? "bg-emerald-500"
      : "bg-blue-500";

  return (
    <div className="w-full px-2 animate-in fade-in zoom-in-95 duration-300">
      <div className="flex flex-col gap-0.5">
        {/* INFO SUPERIOR: STATUS E PORCENTAGEM */}
        <div className="flex justify-between items-center px-0.5">
          <div className={`flex items-center gap-1 ${corBase}`}>
            {isErro ? (
              <LuCircleAlert size={8} />
            ) : isConcluido ? (
              <LuCircleCheck size={8} />
            ) : (
              <LuLoader size={8} className="animate-spin" />
            )}
            <span className="text-[7px] font-black uppercase tracking-tighter italic">
              {isErro ? "Falha" : isConcluido ? "Finalizado" : "Sincronizando"}
            </span>
          </div>

          <span className={`text-[8px] font-mono font-black ${corBase}`}>
            {progresso.porcentagem}
          </span>
        </div>

        {/* CONTAINER DA BARRA */}
        <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
          <div
            className={`h-full ${bgBarra} transition-all duration-500 ease-out shadow-[0_0_8px_rgba(0,0,0,0.1)]`}
            style={{ width: progresso.porcentagem }}
          />
        </div>

        {/* CONTADOR MICRO */}
        <div className="flex justify-center">
          <span className="text-[6px] font-bold text-slate-400 uppercase tracking-widest">
            {progresso.processados} / {progresso.total} ITENS
          </span>
        </div>
      </div>
    </div>
  );
};
