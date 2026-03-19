import {
  getPlanoById,
  PLANOS,
  type IPlano,
  type PixPaymentResponse,
} from "@dutoo/core";
import { useEffect, useRef, useState } from "react";
import { LuWallet } from "react-icons/lu";
import { useNavigate } from "react-router-dom";
import GeneralServiceManager from "../../services/api/GeneralServiceManager";

const CkeckoutPlanes = () => {
  const navigate = useNavigate();
  const pollingRef = useRef<number | null>(null);
  const EXPIRATION_TIME = 30 * 60 * 1000;

  // --- INICIALIZAÇÃO SÍNCRONA: Se existir e for válido, entra direto na tela de pagamento ---
  const [pixData, setPixData] = useState<PixPaymentResponse | null>(() => {
    const salvo = localStorage.getItem("@Dutoo:PendingPix");
    if (!salvo) return null;
    try {
      const parsed = JSON.parse(salvo);
      const dataCriacao = parsed.createdAt
        ? new Date(parsed.createdAt).getTime()
        : 0;
      if (Date.now() - dataCriacao < EXPIRATION_TIME) return parsed;
      return null;
    } catch {
      return null;
    }
  });

  const [valorSelecionado, setValorSelecionado] = useState<number | null>(
    () => {
      const planIdSalvo = localStorage.getItem("@Dutoo:PendingPlanId");
      if (!planIdSalvo || !pixData) return null;
      const plano = getPlanoById(planIdSalvo as any);
      return plano ? plano.valor : null;
    },
  );

  const [loadingQr, setLoadingQr] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [pago, setPago] = useState(false);

  useEffect(() => {
    // Se restaurou do cache, valida se já foi pago ou inicia o polling em background
    if (pixData) {
      GeneralServiceManager.checkPaymentStatus(pixData.transactionId)
        .then((res) => {
          if (res.success && res.data?.status === "approved") {
            processarSucesso();
          } else {
            iniciarPolling(pixData.transactionId, pixData.createdAt);
          }
        })
        .catch(() => {
          iniciarPolling(pixData.transactionId, pixData.createdAt);
        });
    }
    return () => pararPolling();
  }, []);

  const limparCache = () => {
    localStorage.removeItem("@Dutoo:PendingPix");
    localStorage.removeItem("@Dutoo:PendingPlanId");
  };

  const pararPolling = () => {
    if (pollingRef.current) {
      window.clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  };

  const processarSucesso = () => {
    setPago(true);
    pararPolling();
    limparCache();
    setTimeout(() => navigate("/credits/entrada"), 5000);
  };

  const iniciarPolling = (id: string, createdAt?: string) => {
    pararPolling();
    pollingRef.current = window.setInterval(async () => {
      if (createdAt) {
        const tempoPassado = Date.now() - new Date(createdAt).getTime();
        if (tempoPassado > EXPIRATION_TIME) {
          setErro("O QR Code expirou. Por favor, gere um novo.");
          cancelar();
          return;
        }
      }
      const res = await GeneralServiceManager.checkPaymentStatus(id);
      if (res.success && res.data?.status === "approved") processarSucesso();
    }, 5000);
  };

  const gerarCobranca = async (plano: IPlano) => {
    setLoadingQr(true);
    setErro(null);
    setValorSelecionado(plano.valor);
    localStorage.setItem("@Dutoo:PendingPlanId", plano.id);

    try {
      const res = await GeneralServiceManager.generatePixPayment({
        planId: plano.id,
      });
      if (res.success && res.data) {
        setPixData(res.data);
        localStorage.setItem("@Dutoo:PendingPix", JSON.stringify(res.data));
        iniciarPolling(res.data.transactionId, res.data.createdAt);
      } else {
        setErro(res.error || "Erro ao gerar PIX.");
        setValorSelecionado(null);
        limparCache();
      }
    } catch (e) {
      setErro("Serviço temporariamente indisponível.");
      setValorSelecionado(null);
      limparCache();
    } finally {
      setLoadingQr(false);
    }
  };

  const cancelar = () => {
    pararPolling();
    setPixData(null);
    setValorSelecionado(null);
    setPago(false);
    limparCache();
  };

  const labelStyle =
    "text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block";

  return (
    <div className="p-2 min-h-screen bg-slate-50/30 font-sans antialiased">
      <section className="w-full bg-white rounded-4xl border border-slate-200 p-6 sm:p-10 shadow-sm overflow-hidden relative min-h-150 flex flex-col">
        {!pixData && !valorSelecionado && (
          <div className="animate-in fade-in duration-500 flex flex-col h-full">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white shadow-lg">
                <LuWallet size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-800 uppercase italic tracking-tighter leading-none">
                  Recarregar
                </h1>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                  Créditos Vitalícios • Sem Expiração
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1">
              {PLANOS.map((p) => (
                <div
                  key={p.nome}
                  className="group relative overflow-hidden rounded-4xl border-2 border-slate-100 bg-white p-7 transition-all hover:border-slate-900 flex flex-col justify-between h-75"
                >
                  <div
                    className={`absolute inset-0 bg-linear-to-br ${p.gradient} opacity-0 group-hover:opacity-100 transition-opacity`}
                  />
                  <div className="relative z-10">
                    <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-[9px] font-black uppercase tracking-widest mb-6">
                      Plano {p.nome}
                    </span>
                    <div className="flex items-baseline gap-2">
                      <h2 className="text-5xl font-black tracking-tighter text-slate-900">
                        {p.creditos}
                      </h2>
                      <span className="text-sm font-black text-slate-400 uppercase tracking-widest">
                        unid.
                      </span>
                    </div>
                  </div>
                  <div className="relative z-10 pt-6 border-t border-slate-50">
                    <div className="mb-4 text-2xl font-black text-slate-900 italic">
                      R$ {p.valor.toFixed(2)}
                    </div>
                    <button
                      onClick={() => gerarCobranca(p)}
                      className="w-full bg-slate-900 text-white h-14 rounded-2xl font-black text-[11px] uppercase tracking-[0.15em] hover:bg-blue-600 transition-all active:scale-[0.97] shadow-lg shadow-slate-200"
                    >
                      Selecionar Plano
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(pixData || valorSelecionado) && (
          <div className="flex-1 flex flex-col max-w-5xl mx-auto w-full animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between mb-8">
              <button
                onClick={cancelar}
                className="flex items-center gap-2 text-slate-400 hover:text-slate-900 font-black text-[10px] uppercase tracking-widest transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="3"
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
                Voltar aos Planos
              </button>
              <div className="flex items-center gap-2 px-4 py-1.5 bg-blue-50 rounded-full border border-blue-100">
                <span
                  className={`w-1.5 h-1.5 rounded-full animate-pulse ${pago ? "bg-green-500" : "bg-blue-600"}`}
                ></span>
                <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest">
                  {pago ? "Pagamento Confirmado" : "Aguardando Pix"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center flex-1">
              <div className="space-y-8">
                <div>
                  <h2 className="text-4xl font-black tracking-tighter text-slate-900 uppercase italic leading-none">
                    Pague com Pix.
                  </h2>
                  <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-2">
                    Créditos liberados instantaneamente.
                  </p>
                </div>
                <div className="p-7 bg-slate-50 rounded-4xl border border-slate-100 space-y-6">
                  <div>
                    <label className={labelStyle}>Valor do Investimento</label>
                    <div className="text-4xl font-black text-slate-900 tracking-tighter italic">
                      R$ {valorSelecionado?.toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 rounded-[40px] p-8 lg:p-12 flex flex-col items-center justify-center border border-slate-100 relative min-h-105">
                {pago ? (
                  <div className="text-center animate-in zoom-in duration-300">
                    <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-green-200 text-white text-4xl">
                      ✓
                    </div>
                    <h3 className="text-2xl font-black text-slate-900 uppercase italic">
                      Confirmado!
                    </h3>
                  </div>
                ) : (
                  <>
                    <div className="bg-white p-5 rounded-[2.5rem] shadow-2xl shadow-slate-200 mb-8 border border-slate-50">
                      {pixData && !loadingQr ? (
                        <img
                          src={`data:image/jpeg;base64,${pixData.qrCodeBase64}`}
                          className="w-48 h-48 lg:w-56 lg:h-56 animate-in fade-in duration-300"
                          alt="QR Code"
                        />
                      ) : (
                        <div className="w-48 h-48 lg:w-56 lg:h-56 bg-slate-100 animate-pulse rounded-2xl flex items-center justify-center">
                          <span className="text-[9px] font-black text-slate-300 uppercase">
                            Gerando...
                          </span>
                        </div>
                      )}
                    </div>
                    <button
                      disabled={loadingQr || !pixData}
                      onClick={() => {
                        navigator.clipboard.writeText(pixData?.copyPaste || "");
                        alert("Copiado!");
                      }}
                      className="w-full h-14 bg-white border-2 border-slate-900 text-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loadingQr ? "Carregando..." : "Copiar Código Pix"}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {erro && (
          <div className="mt-6 p-4 bg-red-50 text-red-600 rounded-2xl text-center font-black text-[10px] uppercase">
            {erro}
          </div>
        )}

        <footer className="mt-auto pt-8 flex justify-between items-center border-t border-slate-50">
          <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">
            Dutoo Tech © 2026
          </span>
          <div className="flex gap-4">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">
              ⚡ Instantâneo
            </span>
          </div>
        </footer>
      </section>
    </div>
  );
};

export default CkeckoutPlanes;
