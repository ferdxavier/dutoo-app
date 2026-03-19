import type { SolicitacaoResponse } from "@dutoo/core";
import { LuArrowLeft, LuCircleAlert } from "react-icons/lu";
import { useNavigate } from "react-router-dom";

interface AcessDeniedSolicitacaoModalProps {
  solicitacao: SolicitacaoResponse;
}

export function AcessDeniedSolicitacaoModal({
  solicitacao,
}: AcessDeniedSolicitacaoModalProps) {
  const navigate = useNavigate();

  return (
    <>
      <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300">
        <div className="bg-white p-8 rounded-[40px] shadow-2xl border border-slate-100 max-w-md w-full text-center animate-in zoom-in-95 duration-500">
          <div className="mx-auto w-20 h-20 bg-amber-50 text-amber-500 rounded-3xl flex items-center justify-center mb-6">
            <LuCircleAlert size={40} />
          </div>
          <h2 className="text-2xl font-black text-slate-800 uppercase italic tracking-tighter">
            Acesso Restrito
          </h2>
          <p className="text-sm font-medium text-slate-500 mt-4 leading-relaxed">
            Esta solicitação está com o status{" "}
            <strong className="text-slate-900">"{solicitacao.situacao}"</strong>
            . Apenas viagens{" "}
            <strong className="text-blue-600">PENDENTES</strong> podem ser
            editadas ou digitalizadas nesta página.
          </p>
          <button
            onClick={() => navigate("/dashboard")}
            className="mt-8 w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-[10px] flex items-center justify-center gap-2 hover:bg-slate-800 transition-all active:scale-95 shadow-lg shadow-slate-200"
          >
            <LuArrowLeft size={16} /> Voltar para o Dashboard
          </button>
        </div>
      </div>
    </>
  );
}
