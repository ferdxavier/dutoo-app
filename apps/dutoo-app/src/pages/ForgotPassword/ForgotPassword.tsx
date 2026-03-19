import React, { useState } from "react";
import { toast } from "react-hot-toast";
import { LuArrowLeft, LuCircleCheck, LuLoader, LuMail } from "react-icons/lu";
import { useNavigate } from "react-router-dom";
import GeneralServiceManager from "../../services/api/GeneralServiceManager";

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState("");
  const [confirmEmail, setConfirmEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const navigate = useNavigate();

  const handleRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim().toLowerCase() !== confirmEmail.trim().toLowerCase()) {
      return toast.error("Os e-mails informados não conferem.");
    }

    setLoading(true);
    try {
      const response = await GeneralServiceManager.forgotPassword(
        email.trim().toLowerCase(),
      );
      if (response.success) {
        setDone(true);
      } else {
        toast.error(response.error || "Erro ao solicitar recuperação.");
      }
    } catch (err: any) {
      toast.error("Servidor indisponível no momento.");
    } finally {
      setLoading(false);
    }
  };

  const handleNoAction = (e: React.SyntheticEvent) => {
    e.preventDefault();
    toast.error("Para sua segurança, digite o e-mail manualmente.");
  };

  const inputStyle =
    "w-full bg-slate-50 text-slate-700 px-6 py-4 border-2 border-slate-50 rounded-3xl focus:border-blue-100 focus:bg-white outline-none transition-all placeholder:text-slate-300 font-bold text-sm shadow-inner";
  const labelStyle =
    "text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 flex items-center gap-2";

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      {/* CONTAINER PARA ALINHAMENTO DO VOLTAR */}
      <div className="max-w-md w-full">
        <button
          onClick={() => navigate("/")}
          className="mb-6 flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-slate-900 transition-colors uppercase tracking-widest px-4"
        >
          <LuArrowLeft size={14} /> Voltar para o Login
        </button>

        <div className="bg-white border border-slate-100 rounded-[40px] shadow-2xl p-10 relative overflow-hidden animate-in fade-in zoom-in-95 duration-500">
          {/* Barra decorativa azul para Recuperação */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-blue-500" />

          <div className="text-center mb-8">
            <h2 className="text-2xl font-black text-slate-700 italic uppercase">
              Recuperar Acesso
            </h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">
              Validação dupla de segurança
            </p>
          </div>

          {!done ? (
            <form
              onSubmit={handleRecover}
              className="space-y-5"
              autoComplete="off"
            >
              <div className="space-y-1.5">
                <label className={labelStyle}>
                  <LuMail size={12} /> E-mail da Conta
                </label>
                <input
                  type="email"
                  name="recovery_field_alpha"
                  className={inputStyle}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="off"
                  placeholder="Ex: joao@empresa.com"
                />
              </div>

              <div className="space-y-1.5">
                <label className={labelStyle}>
                  <LuCircleCheck size={12} /> Confirmar E-mail
                </label>
                <input
                  type="email"
                  name="confirmation_field_beta"
                  className={inputStyle}
                  value={confirmEmail}
                  onChange={(e) => setConfirmEmail(e.target.value)}
                  onPaste={handleNoAction}
                  onContextMenu={handleNoAction}
                  onDrop={handleNoAction}
                  autoComplete="off"
                  required
                  placeholder="Repita o e-mail manualmente"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 text-white font-black py-5 rounded-3xl transition-all uppercase tracking-widest text-[11px] flex justify-center items-center gap-3 disabled:opacity-30 group"
              >
                {loading ? (
                  <LuLoader className="animate-spin" />
                ) : (
                  "Solicitar Link de Redefinição"
                )}
              </button>
            </form>
          ) : (
            <div className="text-center py-6 space-y-4 animate-in zoom-in-95">
              <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto">
                <LuMail size={32} />
              </div>
              <p className="text-sm font-bold text-slate-600">
                Verifique sua caixa de entrada!
              </p>
              <p className="text-[10px] text-slate-400 uppercase font-black leading-relaxed">
                Se o e-mail estiver em nossa base, um link de redefinição foi
                enviado. Verifique também o spam.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
