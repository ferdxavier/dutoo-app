import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  LuArrowRight,
  LuCircleAlert,
  LuLoader,
  LuLock,
  LuZap,
} from "react-icons/lu";
import { useNavigate, useSearchParams } from "react-router-dom";
import { handleConfirmPasswordReset, pb } from "../../lib/pocketbase";

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (pb.authStore.token) {
      pb.authStore.clear();
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      const msg = "A SENHA DEVE TER PELO MENOS 8 CARACTERES.";
      setError(msg);
      return toast.error(msg);
    }

    if (password !== passwordConfirm) {
      const msg = "AS SENHAS NÃO COINCIDEM!";
      setError(msg);
      return toast.error(msg);
    }

    setLoading(true);

    try {
      await handleConfirmPasswordReset(token || "", password, passwordConfirm);

      toast.success("SENHA ALTERADA COM SUCESSO!", { duration: 3000 });
      setTimeout(() => navigate("/"), 2200);
    } catch (err: any) {
      console.error("DEBUG_POCKETBASE_ERROR:", err);

      // MENSAGEM PADRÃO
      let msg = "ERRO AO PROCESSAR SOLICITAÇÃO.";

      // Lógica de extração de erro mais agressiva
      const status = err?.status || err?.originalError?.status;
      const responseData = err?.data || err?.originalError?.data;

      // Se for 400 ou tiver erro de validação nos dados, o link expirou ou é inválido
      if (
        status === 400 ||
        status === 404 ||
        responseData?.token ||
        responseData?.password
      ) {
        msg = "LINK DE REDEFINIÇÃO EXPIRADO OU JÁ UTILIZADO.";
      } else if (
        err?.message?.includes("validation") ||
        err?.message?.includes("data")
      ) {
        msg = "LINK EXPIRADO OU INVÁLIDO. SOLICITE UM NOVO.";
      } else if (status === 0) {
        msg = "SEM CONEXÃO COM O SERVIDOR.";
      }

      setError(msg.toUpperCase());
      toast.error(msg.toUpperCase(), {
        duration: 6000,
        icon: "⚠️",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6">
        <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-xl text-center space-y-4">
          <div className="text-slate-400 font-black uppercase tracking-widest text-[10px] italic">
            Token de redefinição inválido ou ausente.
          </div>
          <button
            onClick={() => navigate("/")}
            className="w-full bg-slate-900 text-white px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg active:scale-95"
          >
            Voltar ao Início
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans selection:bg-blue-100 selection:text-blue-600">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-[120px]" />
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-slate-200/40 rounded-full blur-[100px]" />
      </div>

      <div className="max-w-md w-full relative animate-in fade-in duration-700">
        <div className="bg-white border border-slate-100 rounded-[40px] shadow-2xl shadow-slate-200/60 p-10 backdrop-blur-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-linear-to-r from-blue-500 to-emerald-500" />

          <div className="text-center mb-8">
            <div className="flex flex-col items-center">
              <h1 className="text-5xl font-black tracking-tighter flex items-center italic">
                <span className="bg-linear-to-b from-slate-700 via-slate-400 to-slate-700 bg-clip-text text-transparent px-2 border-y-4 border-slate-200 rounded-sm">
                  DUTOO
                </span>
                <span className="text-blue-600 ml-2">ANTT</span>
              </h1>
              <p className="text-slate-400 mt-3 text-[10px] font-black uppercase tracking-[0.2em] italic">
                Redefinição de Credenciais
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-3xl text-[9px] font-black border border-red-100 flex items-start gap-3 animate-in zoom-in-95 uppercase tracking-tight leading-relaxed">
                <LuCircleAlert size={16} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 flex items-center gap-2">
                <LuLock size={12} /> Nova Senha
              </label>
              <input
                type="password"
                className="w-full bg-slate-50 text-slate-700 px-6 py-4 border-2 border-slate-50 rounded-3xl focus:border-blue-100 focus:bg-white outline-none transition-all placeholder:text-slate-300 font-bold text-sm shadow-inner"
                placeholder="No mínimo 8 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 flex items-center gap-2">
                <LuLock size={12} /> Confirmar Nova Senha
              </label>
              <input
                type="password"
                className="w-full bg-slate-50 text-slate-700 px-6 py-4 border-2 border-slate-50 rounded-3xl focus:border-blue-100 focus:bg-white outline-none transition-all placeholder:text-slate-300 font-bold text-sm shadow-inner"
                placeholder="Repita a nova senha"
                value={passwordConfirm}
                onChange={(e) => setPasswordConfirm(e.target.value)}
                required
                autoComplete="new-password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 hover:bg-blue-600 text-white font-black py-5 rounded-3xl transition-all shadow-xl shadow-blue-100 disabled:opacity-30 flex justify-center items-center mt-10 uppercase tracking-[0.15em] text-[11px] italic group active:scale-95"
            >
              {loading ? (
                <div className="flex items-center gap-3">
                  <LuLoader className="animate-spin" size={18} />
                  <span>Atualizando...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <LuZap
                    size={18}
                    className="text-yellow-400 group-hover:text-white"
                  />
                  <span>Confirmar Alteração</span>
                  <LuArrowRight
                    size={16}
                    className="ml-2 group-hover:translate-x-1 transition-transform"
                  />
                </div>
              )}
            </button>
          </form>

          <div className="text-center mt-6">
            <button
              onClick={() => navigate("/")}
              className="text-[9px] font-black text-slate-400 hover:text-blue-600 uppercase tracking-tighter transition-all"
            >
              Cancelar e voltar
            </button>
          </div>
        </div>

        <p className="text-center text-slate-400 text-[10px] font-bold mt-6 uppercase tracking-widest">
          &copy; {new Date().getFullYear()}{" "}
          <span className="text-blue-600">DUTOO ANTT</span> &bull; v2.0
        </p>
      </div>
    </div>
  );
}
