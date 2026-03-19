import React, { useEffect, useState } from "react";
import {
  LuArrowRight,
  LuCircleAlert,
  LuLoader,
  LuLock,
  LuUser,
  LuZap,
} from "react-icons/lu";
import { useNavigate } from "react-router-dom";
import { handleLogin } from "../../lib/pocketbase";
import GeneralServiceManager from "../../services/api/GeneralServiceManager";

const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const reason = params.get("reason");

    if (reason === "unverified") {
      setError("ACESSO PENDENTE: Sua conta aguarda verificação de e-mail.");
    } else if (reason === "session_expired") {
      setError("SESSÃO ENCERRADA: Por favor, faça login novamente.");
    }
  }, [location]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const emailClean = email.trim().toLowerCase();

    try {
      const userRecord = await handleLogin(emailClean, password);

      // CHAMADA CRUCIAL: Limpa o cache do backend para este usuário
      // Isso garante que o Express use os dados novos (verified, chaves, etc)
      try {
        await GeneralServiceManager.flushUserCache(userRecord.id);
      } catch (flushErr) {
        // Logamos mas não travamos o login se o flush falhar
        console.warn("Aviso: Não foi possível limpar o cache do backend");
      }

      navigate("/dashboard");
    } catch (err: any) {
      console.error("Erro ao logar:", err.message);

      // Mapeamento de mensagens de erro amigáveis
      if (err.message.includes("CONTA_NAO_VERIFICADA")) {
        setError("ACESSO PENDENTE: Sua conta aguarda verificação de e-mail.");
      } else if (err.message.includes("SERVIDOR_OFFLINE")) {
        setError("O serviço DUTOO está temporariamente indisponível.");
      } else if (err.message.includes("CREDENCIAIS_INVALIDAS")) {
        setError("Identificação não reconhecida. Verifique seus dados.");
      } else {
        setError(err.message || "Erro técnico ao processar acesso.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans selection:bg-blue-100 selection:text-blue-600">
      {/* Background Decorativo Estilo Dashboard */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-[120px]" />
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-slate-200/40 rounded-full blur-[100px]" />
      </div>

      <div className="max-w-md w-full relative animate-in fade-in duration-700">
        <div className="bg-white border border-slate-100 rounded-[40px] shadow-2xl shadow-slate-200/60 p-10 backdrop-blur-sm relative overflow-hidden">
          {/* Barra de destaque superior igual aos seus modais */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-linear-to-r from-blue-500 to-emerald-500" />

          <div className="text-center mb-8">
            <div className="flex flex-col items-center">
              {/* Logo com Estilo Cano ANTT */}
              <h1 className="text-5xl font-black tracking-tighter flex items-center italic">
                <span className="bg-linear-to-b from-slate-700 via-slate-400 to-slate-700 bg-clip-text text-transparent px-2 border-y-4 border-slate-200 rounded-sm">
                  DUTOO
                </span>
                <span className="text-blue-600 ml-2">ANTT</span>
              </h1>
              <p className="text-slate-400 mt-3 text-[10px] font-black uppercase tracking-[0.2em] italic">
                Sincronização de Dados e Viagens
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-3xl text-[10px] font-bold border border-red-100 flex items-center gap-3 animate-in zoom-in-95 uppercase tracking-tight">
                <LuCircleAlert size={18} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 flex items-center gap-2">
                <LuUser size={12} /> E-mail Corporativo
              </label>
              <input
                type="email"
                className="w-full bg-slate-50 text-slate-700 px-6 py-4 border-2 border-slate-50 rounded-3xl focus:border-blue-100 focus:bg-white outline-none transition-all placeholder:text-slate-300 font-bold text-sm shadow-inner"
                placeholder="nome.sobrenome@antt.gov.br"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setEmail(email.trim())} // Remove os espaços ao sair do campo
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 flex items-center gap-2">
                <LuLock size={12} /> Senha de Acesso
              </label>
              <input
                type="password"
                className="w-full bg-slate-50 text-slate-700 px-6 py-4 border-2 border-slate-50 rounded-3xl focus:border-blue-100 focus:bg-white outline-none transition-all placeholder:text-slate-300 font-bold text-sm shadow-inner"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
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
                  <span>Validando Acesso...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <LuZap
                    size={18}
                    className="text-yellow-400 group-hover:text-white"
                  />
                  <span>Entrar no Painel</span>
                  <LuArrowRight
                    size={16}
                    className="ml-2 group-hover:translate-x-1 transition-transform"
                  />
                </div>
              )}
            </button>
          </form>
          {/* BOTÕES LINKS MODESTOS - ABAIXO DO FORM */}
          <div className="flex flex-col sm:flex-row items-center justify-between px-4 mt-6 gap-4">
            <button
              onClick={() => navigate("/forgot-password")}
              className="text-[9px] font-black text-blue-500/60 hover:text-blue-600 uppercase tracking-tighter transition-all"
            >
              Esqueceu sua senha?
            </button>
            <button
              onClick={() => navigate("/register")}
              className="text-[9px] font-black text-slate-400 hover:text-slate-600 uppercase tracking-tighter transition-all"
            >
              Criar conta gratuita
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
};

export default Login;
