import React from "react";
import { TourGuide } from "../../components/tourGuide/TourGuide";
import { useProfile } from "./useProfile";

const ProfilePage: React.FC = () => {
  const {
    updateUser,
    isUpdating,
    formData,
    handleChange,
    openTestModal,
    setIsPassModalOpen,
    canSync,
    isSyncing,
    handleSyncPlacas,
    setFormData,
    newPlaca,
    setNewPlaca,
    validateAndAddPlaca,
    isTestingModalOpen,
    handleRunTest,
    testData,
    setTestData,
    setIsTestingModalOpen,
    isTestingConnection,
    isPassModalOpen,
    handleUpdateAppPassword,
    passData,
    profileSteps,
    setPassData,
    isUpdatingPassword,
    handleResetSenha,
  } = useProfile();

  if (!formData)
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-50 text-green-600 font-black animate-pulse">
        CARREGANDO...
      </div>
    );

  const inputStyle =
    "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 h-12 text-sm font-bold outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all";
  const labelStyle =
    "text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 mb-1 block";

  return (
    <div className="p-1 lg:p-4">
      <section className="w-full bg-white rounded-[40px] border border-slate-200 p-6 sm:p-10 shadow-sm overflow-hidden relative tour-perfil-container">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateUser(formData);
          }}
          className="space-y-7"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
            <div>
              <label className={labelStyle}>Nome / Responsável</label>
              <input
                className={inputStyle}
                name="name"
                maxLength={60}
                minLength={3}
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label className={labelStyle}>CNPJ</label>
              <input
                className={`${inputStyle} text-slate-400 cursor-not-allowed`}
                value={formData.cnpj?.replace(
                  /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
                  "$1.$2.$3/$4-$5",
                )}
                readOnly
              />
            </div>
            <div>
              <label className={labelStyle}>Razão Social</label>
              <input
                maxLength={60}
                minLength={3}
                className={inputStyle}
                name="razao"
                value={formData.razao}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label className={labelStyle}>Nome Fantasia</label>
              <input
                maxLength={60}
                minLength={3}
                className={inputStyle}
                name="fantasia"
                value={formData.fantasia}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label className={labelStyle}>E-mail (Login)</label>
              <input
                className={`${inputStyle} text-slate-400 cursor-not-allowed`}
                value={formData.email}
                readOnly
              />
            </div>
            <div>
              <label className={labelStyle}>Telefone</label>
              <input
                className={inputStyle}
                name="telefone"
                value={formData.telefone}
                maxLength={12}
                minLength={11}
                inputMode="numeric"
                onChange={(e) => {
                  e.target.value = e.target.value.replace(/\D/g, "");
                  handleChange(e);
                }}
                required
              />
            </div>
          </div>

          <hr className="border-slate-100" />

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
              {/* CONTAINER SENHA ANTT */}
              <div className="flex flex-col gap-2 w-full tour-senha-antt">
                <div className="flex items-center justify-between px-1">
                  <label className={labelStyle}>Senha ANTT</label>
                  <button
                    type="button"
                    onClick={openTestModal}
                    className="text-[9px] font-black text-blue-600 uppercase tracking-widest hover:underline"
                  >
                    Testar Conexão
                  </button>
                </div>
                <input
                  name="anttpw"
                  type="password"
                  maxLength={20}
                  value={formData.anttpw || ""}
                  placeholder="••••••••"
                  onChange={handleChange}
                  className={inputStyle}
                />
              </div>

              {/* CONTAINER SENHA APP */}
              <div className="w-full tour-senha-app">
                <button
                  type="button"
                  onClick={() => setIsPassModalOpen(true)}
                  className="w-full h-12 flex items-center justify-center gap-3 bg-white border-2 border-slate-900 text-slate-900 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all active:scale-[0.98]"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                  Alterar Senha do Aplicativo
                </button>
              </div>
            </div>

            <div className="space-y-2 tour-frota-placas">
              <div className="flex items-center justify-between px-1">
                <label className={labelStyle}>Frota Operacional</label>
                <button
                  type="button"
                  disabled={!canSync || isSyncing}
                  onClick={handleSyncPlacas}
                  className={`text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 group ${canSync ? "text-green-600 hover:text-green-800" : "text-slate-300 cursor-not-allowed"}`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${isSyncing ? "bg-green-600 animate-ping" : canSync ? "bg-green-600" : "bg-slate-200"}`}
                  />
                  <span className="border-b border-transparent group-hover:border-current">
                    {isSyncing ? "Sincronizando..." : "Sincronizar Frota"}
                  </span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2 p-4 bg-slate-50 border border-slate-100 rounded-2xl min-h-18 transition-all">
                {(formData.placas || []).map((placa: string, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-3 py-1 rounded-lg text-[12px] font-mono font-black shadow-sm"
                  >
                    {placa}
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          placas: formData.placas.filter(
                            (_: string, i: number) => i !== idx,
                          ),
                        })
                      }
                      className="text-slate-300 hover:text-red-500 text-lg transition-colors"
                    >
                      ✕
                    </button>
                  </div>
                ))}
                <input
                  type="text"
                  value={newPlaca}
                  maxLength={7}
                  onChange={(e) => setNewPlaca(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      e.stopPropagation();
                      if (newPlaca.trim()) validateAndAddPlaca(newPlaca);
                    }
                  }}
                  onBlur={() => {
                    if (newPlaca.trim() && formData) {
                      validateAndAddPlaca(newPlaca);
                    }
                  }}
                  placeholder="+ ADICIONAR PLACA"
                  className="flex-1 min-w-37.5 bg-transparent outline-none text-[11px] font-black text-slate-700 uppercase tracking-tight ml-2 self-center"
                />
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={isUpdating}
              className="w-full h-14 flex items-center justify-center gap-2 bg-slate-900 hover:bg-black disabled:bg-slate-100 disabled:text-slate-400 text-white rounded-2xl font-black text-xs uppercase transition-all shadow-xl shadow-slate-200 group tour-salvar-perfil"
            >
              {isUpdating ? "Salvando..." : "Salvar Configurações"}
            </button>
          </div>
        </form>

        {/* MODAL DE TESTE DE CONEXÃO ANTT */}
        {isTestingModalOpen && (
          <div className="fixed inset-0 z-1000 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
            <div className="bg-white w-full max-w-sm rounded-4xl p-6 shadow-2xl border border-slate-100">
              <div className="text-center mb-6">
                <h3 className="text-lg font-black text-slate-800 uppercase italic">
                  Verificar Acesso ANTT
                </h3>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                  Teste suas credenciais de acesso
                </p>
              </div>
              <form onSubmit={handleRunTest} className="space-y-4">
                <div>
                  <label className={labelStyle}>Placa de Teste</label>
                  <input
                    type="text"
                    className={inputStyle}
                    maxLength={7}
                    required
                    value={testData.placa}
                    onChange={(e) =>
                      setTestData({
                        ...testData,
                        placa: e.target.value.toUpperCase(),
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelStyle}>Senha ANTT</label>
                  <input
                    type="password"
                    className={inputStyle}
                    required
                    value={testData.senha}
                    onChange={(e) =>
                      setTestData({ ...testData, senha: e.target.value })
                    }
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsTestingModalOpen(false)}
                    className="flex-1 h-11 rounded-xl font-black text-[9px] uppercase bg-slate-100 text-slate-500 hover:bg-slate-200"
                  >
                    Voltar
                  </button>
                  <button
                    type="submit"
                    disabled={isTestingConnection}
                    className="flex-1 h-11 rounded-xl font-black text-[9px] uppercase bg-blue-600 text-white hover:bg-blue-700 transition-all"
                  >
                    {isTestingConnection ? "Testando..." : "Iniciar Teste"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL COMPACTO DE SENHA DO APP */}
        {isPassModalOpen && (
          <div className="fixed inset-0 z-1000 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
            <div className="bg-white w-full max-w-sm rounded-4xl p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in duration-200">
              <div className="text-center mb-6">
                <h3 className="text-lg font-black text-slate-800 uppercase italic">
                  Senha da Conta
                </h3>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                  Atualize seus dados de acesso
                </p>
              </div>
              <form onSubmit={handleUpdateAppPassword} className="space-y-3">
                <div>
                  <label className={labelStyle}>Senha Atual</label>
                  <input
                    type="password"
                    className={inputStyle}
                    required
                    disabled={isUpdatingPassword}
                    value={passData.current}
                    onChange={(e) =>
                      setPassData({ ...passData, current: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelStyle}>Nova Senha</label>
                  <input
                    type="password"
                    minLength={8}
                    className={inputStyle}
                    required
                    disabled={isUpdatingPassword}
                    value={passData.new}
                    onChange={(e) =>
                      setPassData({ ...passData, new: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelStyle}>Confirmar Nova</label>
                  <input
                    type="password"
                    minLength={8}
                    className={inputStyle}
                    required
                    disabled={isUpdatingPassword}
                    value={passData.confirm}
                    onChange={(e) =>
                      setPassData({ ...passData, confirm: e.target.value })
                    }
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsPassModalOpen(false)}
                    disabled={isUpdatingPassword}
                    className="flex-1 h-11 rounded-xl font-black text-[9px] uppercase bg-slate-100 text-slate-500 hover:bg-slate-200 transition-all disabled:opacity-50"
                  >
                    Voltar
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdatingPassword}
                    className="flex-1 h-11 rounded-xl font-black text-[9px] uppercase bg-slate-900 text-white shadow-lg shadow-slate-200 hover:bg-black transition-all disabled:bg-slate-400"
                  >
                    {isUpdatingPassword ? "Processando..." : "Atualizar"}
                  </button>
                </div>
              </form>
              <div className="mt-6 pt-4 border-t border-slate-100 text-center">
                <button
                  type="button"
                  disabled={isUpdatingPassword}
                  onClick={handleResetSenha}
                  className="text-[9px] font-black text-blue-600 uppercase tracking-tighter hover:text-blue-800 transition-colors disabled:opacity-50"
                >
                  Esqueci minha senha, enviar link por e-mail
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
      <TourGuide steps={profileSteps} pageKey="profile" />
    </div>
  );
};

export default ProfilePage;
