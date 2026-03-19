import { useState } from "react";
import { LuEye, LuEyeOff } from "react-icons/lu";
import { Link } from "react-router-dom";
import type { UserRecord } from "../../../contexts/AuthContext";

interface PopCreditsResumeProps {
  user: UserRecord | null;
}

export function PopCreditsResume({ user }: PopCreditsResumeProps) {
  return (
    <div className="bg-white border border-slate-200 px-3 py-1 rounded-2xl shadow-sm overflow-hidden flex flex-col pointer-events-auto">
      <div className="pt-1.5 pb-1 px-2 flex flex-col items-center">
        <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
          Créditos
        </span>
        {(() => {
          const storageKey = `${user?.cnpj}_hide_credits`;
          const [isHidden, setIsHidden] = useState(() => {
            const saved = localStorage.getItem(storageKey);
            return saved !== null ? JSON.parse(saved) : false;
          });
          const toggle = () => {
            const next = !isHidden;
            setIsHidden(next);
            localStorage.setItem(storageKey, JSON.stringify(next));
          };
          return (
            <div className="flex items-center gap-2 h-4">
              <span className="font-black text-slate-900 italic tracking-tighter text-base leading-none">
                {isHidden ? "••••" : (user?.credits ?? 0)}
              </span>
              <button
                onClick={toggle}
                className="text-slate-300 hover:text-slate-500 transition-colors"
              >
                {isHidden ? <LuEye size={14} /> : <LuEyeOff size={14} />}
              </button>
            </div>
          );
        })()}
      </div>
      <Link
        to="/credits/todos"
        className="bg-slate-50 border-t rounded-b-lg border-slate-100 py-1 text-center text-[7px] font-black text-slate-400 uppercase tracking-tighter hover:bg-slate-900 hover:text-white transition-all"
      >
        Ver Extrato
      </Link>
    </div>
  );
}
