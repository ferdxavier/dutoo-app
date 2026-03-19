import { LuArrowLeft, LuLock, LuUserPlus } from "react-icons/lu";
import { useNavigate } from "react-router-dom";
import { FeedbackModal } from "./components/FeedbackModal";
import { useRegister } from "./useRegister";

export function RegisterPage() {
  const {
    isSubmitting,
    modal,
    handleCloseModal,
    handleSubmit,
    formData,
    setFormData,
  } = useRegister();
  const navigate = useNavigate();

  const inputStyle =
    "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 h-12 text-sm font-bold outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all";
  const labelStyle =
    "text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 mb-1 block";

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-8 flex flex-col items-center justify-center">
      <FeedbackModal
        isOpen={modal.show}
        type={modal.type}
        title={modal.title}
        message={modal.message}
        onClose={handleCloseModal}
      />

      <div className="w-full max-w-2xl">
        <button
          onClick={() => navigate("/")}
          className="mb-6 flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-slate-900 transition-colors uppercase tracking-widest px-4"
        >
          <LuArrowLeft size={14} /> Voltar para o Login
        </button>

        <section className="w-full bg-white rounded-[40px] border border-slate-200 p-6 sm:p-10 shadow-sm animate-in fade-in zoom-in-95 duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-linear-to-r from-green-500 to-emerald-500" />

          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-green-50 rounded-2xl">
              <LuUserPlus className="text-green-600" size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-800 uppercase italic tracking-tighter">
                Nova Inscrição
              </h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none">
                Dados de acesso ao painel DUTOO
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >
            <div className="md:col-span-2">
              <label className={labelStyle}>Nome Completo</label>
              <input
                required
                type="text"
                className={inputStyle}
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>

            <div className="md:col-span-1">
              <label className={labelStyle}>E-mail Corporativo</label>
              <input
                required
                type="email"
                className={inputStyle}
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
            </div>

            <div className="md:col-span-1">
              <label className={labelStyle}>Telefone</label>
              <input
                required
                type="tel"
                className={inputStyle}
                value={formData.telefone}
                onChange={(e) =>
                  setFormData({ ...formData, telefone: e.target.value })
                }
                placeholder="(00) 00000-0000"
              />
            </div>

            <div className="md:col-span-1 border-t border-dashed border-slate-100 pt-3">
              <label className={labelStyle}>CNPJ</label>
              <input
                required
                type="tel"
                className={inputStyle}
                value={formData.cnpj}
                onChange={(e) =>
                  setFormData({ ...formData, cnpj: e.target.value })
                }
                placeholder="00.000.000/0000-00"
              />
            </div>

            <div className="md:col-span-1 border-t border-dashed border-slate-100 pt-3">
              <label className={labelStyle}>Razão Social</label>
              <input
                required
                type="text"
                className={inputStyle}
                value={formData.razao}
                onChange={(e) =>
                  setFormData({ ...formData, razao: e.target.value })
                }
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelStyle}>Nome Fantasia</label>
              <input
                required
                type="text"
                className={inputStyle}
                value={formData.fantasia}
                onChange={(e) =>
                  setFormData({ ...formData, fantasia: e.target.value })
                }
              />
            </div>

            <div className="md:col-span-1 border-t-2 border-slate-100 pt-4">
              <label className={labelStyle}>Senha</label>
              <div className="relative">
                <input
                  required
                  type="password"
                  className={inputStyle}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                />
                <LuLock
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300"
                  size={16}
                />
              </div>
            </div>

            <div className="md:col-span-1 border-t-2 border-slate-100 pt-4">
              <label className={labelStyle}>Confirmar Senha</label>
              <div className="relative">
                <input
                  required
                  type="password"
                  className={inputStyle}
                  value={formData.passwordConfirm}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      passwordConfirm: e.target.value,
                    })
                  }
                />
                <LuLock
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300"
                  size={16}
                />
              </div>
            </div>

            <div className="md:col-span-2 mt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-black disabled:bg-slate-100 disabled:text-slate-400 text-white py-4 rounded-2xl font-black text-xs uppercase transition-all shadow-xl shadow-slate-200 group"
              >
                {isSubmitting ? "Protegendo dados..." : "Finalizar Inscrição"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
