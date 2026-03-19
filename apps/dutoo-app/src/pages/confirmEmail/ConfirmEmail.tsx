// ConfirmEmail.tsx (Conteúdo completo e corrigido)
import { useEffect, useState } from "react";
import {
  LuArrowRight,
  LuCircleCheck,
  LuCircleX,
  LuLoader,
} from "react-icons/lu";
import { useNavigate, useSearchParams } from "react-router-dom";
import { confirmEmailVerification, pb } from "../../lib/pocketbase";

const ConfirmEmail: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading",
  );
  const navigate = useNavigate();
  const token = searchParams.get("token");

  useEffect(() => {
    // LIMPEZA: Garante que não haja interferência de sessões anteriores
    if (pb.authStore.token) {
      pb.authStore.clear();
    }

    async function verify() {
      if (!token) {
        setStatus("error");
        return;
      }
      try {
        await confirmEmailVerification(token);
        setStatus("success");
        setTimeout(() => navigate("/"), 4000);
      } catch (err) {
        setStatus("error");
      }
    }
    verify();
  }, [token, navigate]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans selection:bg-blue-100 selection:text-blue-600">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-[120px]" />
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-slate-200/40 rounded-full blur-[100px]" />
      </div>

      <div className="max-w-md w-full relative animate-in fade-in duration-700">
        <div className="bg-white border border-slate-100 rounded-[40px] shadow-2xl shadow-slate-200/60 p-10 backdrop-blur-sm relative overflow-hidden text-center">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-linear-to-r from-blue-500 to-emerald-500" />

          <div className="mb-10">
            <h1 className="text-5xl font-black tracking-tighter flex items-center justify-center italic">
              <span className="bg-linear-to-b from-slate-700 via-slate-400 to-slate-700 bg-clip-text text-transparent px-2 border-y-4 border-slate-200 rounded-sm">
                DUTOO
              </span>
              <span className="text-blue-600 ml-2">ANTT</span>
            </h1>
            <p className="text-slate-400 mt-3 text-[10px] font-black uppercase tracking-[0.2em] italic">
              Verificação de Segurança
            </p>
          </div>

          <div className="min-h-40 flex flex-col items-center justify-center">
            {status === "loading" && (
              <div className="flex flex-col items-center gap-6 animate-pulse">
                <div className="relative">
                  <div className="absolute inset-0 bg-blue-200 rounded-full blur-xl opacity-50 animate-ping" />
                  <LuLoader
                    className="animate-spin text-blue-600 relative"
                    size={48}
                  />
                </div>
                <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 italic">
                  Validando Credenciais...
                </h2>
              </div>
            )}

            {status === "success" && (
              <div className="flex flex-col items-center gap-4 animate-in zoom-in-95 duration-500">
                <div className="bg-emerald-50 p-5 rounded-full border border-emerald-100 shadow-sm mb-2">
                  <LuCircleCheck className="text-emerald-500" size={48} />
                </div>
                <h2 className="text-2xl font-black text-slate-800 italic uppercase tracking-tighter">
                  Acesso Liberado!
                </h2>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest italic">
                  E-mail verificado com sucesso.
                </p>
                <div className="mt-6 flex items-center gap-2 text-blue-500 animate-bounce">
                  <span className="text-[9px] font-black uppercase tracking-tighter">
                    Iniciando Painel
                  </span>
                  <LuArrowRight size={14} />
                </div>
              </div>
            )}

            {status === "error" && (
              <div className="flex flex-col items-center gap-4 animate-in slide-in-from-bottom-4 duration-500">
                <div className="bg-red-50 p-5 rounded-full border border-red-100 mb-2">
                  <LuCircleX className="text-red-500" size={48} />
                </div>
                <h2 className="text-2xl font-black text-slate-800 italic uppercase tracking-tighter">
                  Link Expirado
                </h2>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest italic max-w-50 leading-relaxed">
                  O token de verificação é inválido ou já foi utilizado.
                </p>
                <button
                  onClick={() => navigate("/")}
                  className="mt-8 bg-slate-900 hover:bg-blue-600 text-white font-black py-4 px-10 rounded-3xl transition-all shadow-xl shadow-blue-100 uppercase tracking-widest text-[10px] italic active:scale-95"
                >
                  Voltar ao Início
                </button>
              </div>
            )}
          </div>
        </div>

        <p className="text-center text-slate-400 text-[10px] font-bold mt-6 uppercase tracking-widest">
          &copy; {new Date().getFullYear()}{" "}
          <span className="text-blue-600">DUTOO ANTT</span> &bull; v2.0
        </p>
      </div>
    </div>
  );
};

export default ConfirmEmail;
