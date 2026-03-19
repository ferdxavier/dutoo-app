import { useEffect, useState } from "react";
import { Container } from "../../components/container";
import {
  LuBus,
  LuCircle,
  LuCircleCheck,
  LuLoader,
  LuSave,
} from "react-icons/lu";
import { FormEstadual } from "./components/FormEstadual";
import { FormInterestadual } from "./components/FormInterestadual";
import { useAuth } from "../../contexts/AuthContext";
import toast from "react-hot-toast";

type ViagemType = "estadual" | "interestadual";

export function CadastroViagem() {
  const [tipoViagem, setTipoViagem] = useState<ViagemType>("interestadual");
  const [apiResponse, setApiResponse] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);

  const { user, loading } = useAuth();

  // para retirado futura
  useEffect(() => {
    setTipoViagem("interestadual");
    setApiResponse(null);
    setIsSaving(false);
  }, []);

  async function handleSave() {
    //setIsSaving(true);
    // Simulação de chamada de API/Processamento do Robô
    /* setTimeout(() => {
      if (tipoViagem === "estadual") {
        setApiResponse({
          numeroAtf: "ATF-2024-" + Math.floor(Math.random() * 9000),
        });
      } else {
        setApiResponse({
          numSolicitacao: "ANTT-" + Math.floor(Math.random() * 9000),
        });
      }
      setIsSaving(false);
      // Scroll para o topo para ver o número gerado (opcional)
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 2000);*/
    toast.error("Em desenvolvimento, por favor aguarde.");
  }

  if (loading) {
    return (
      <Container>
        <div className="flex flex-col items-center justify-center min-h-100 gap-3">
          <LuLoader className="animate-spin text-blue-600" size={40} />
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest">
            Verificando Autenticação...
          </p>
        </div>
      </Container>
    );
  }

  if (!user) return null;

  return (
    <div className=" p-1 lg:p-4 space-y-6">
      <div className="flex flex-col gap-4">
        {" "}
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <LuBus size={24} />
          </div>
          <div>
            <h1 className="text-xl font-black text-blue-950 uppercase tracking-tighter">
              Nova Solicitação
            </h1>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
              Empresa: <span className="text-blue-600">{user?.razao}</span>
            </p>
          </div>
        </div>
        {/* Feedback visual caso já tenha sido gerado */}
        {apiResponse && (
          <div className="hidden md:flex items-center gap-2 text-emerald-600 font-black text-[10px] uppercase bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
            <LuCircleCheck size={14} /> Solicitado com Sucesso
          </div>
        )}
      </div>

      {/* Seletor de Tipo 
      <div className="grid grid-cols-2 gap-4 mb-8">
        <button
          onClick={() => {
            setTipoViagem("estadual");
            setApiResponse(null);
          }}
          className={`py-4 rounded-2xl font-black uppercase text-xs tracking-widest border-2 transition-all ${
            tipoViagem === "estadual"
              ? "border-blue-500 bg-blue-50 text-blue-700 shadow-sm"
              : "border-gray-100 bg-white text-gray-400 hover:bg-gray-50"
          }`}
        >
          📍 Estadual (ATF)
        </button>
        <button
          onClick={() => {
            setTipoViagem("interestadual");
            setApiResponse(null);
          }}
          className={`py-4 rounded-2xl font-black uppercase text-xs tracking-widest border-2 transition-all ${
            tipoViagem === "interestadual"
              ? "border-green-500 bg-green-50 text-green-700 shadow-sm"
              : "border-gray-100 bg-white text-gray-400 hover:bg-gray-50"
          }`}
        >
          🌎 Interestadual (ANTT)
        </button>
      </div>
*/}
      {/* Formulário Dinâmico */}
      <div className="bg-white rounded-t-3xl border-t border-x border-gray-100 shadow-sm overflow-hidden">
        {tipoViagem === "estadual" ? (
          <FormEstadual user={user} response={apiResponse} />
        ) : (
          <FormInterestadual user={user} response={apiResponse} />
        )}
      </div>

      {/* FOOTER DE AÇÃO: Botão posicionado após o formulário */}
      <div className="p-6 bg-gray-50 rounded-b-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 mb-10">
        <div className="text-center md:text-left">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
            Confirmação de Dados
          </p>
          <p className="text-[9px] text-gray-400 leading-tight">
            Ao finalizar, os dados serão enviados para processamento oficial.
          </p>
        </div>

        {!apiResponse ? (
          <button
            onClick={handleSave}
            disabled={isSaving}
            className={`w-full md:w-auto flex items-center justify-center gap-2 px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg ${
              tipoViagem === "estadual"
                ? "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200"
                : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200"
            } disabled:opacity-50`}
          >
            {isSaving ? (
              <LuLoader className="animate-spin" size={18} />
            ) : (
              <LuSave size={18} />
            )}
            {isSaving ? "Enviando..." : "Finalizar e Gerar Solicitação"}
          </button>
        ) : (
          <div className="w-full md:w-auto flex items-center justify-center gap-2 px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest bg-emerald-500 text-white shadow-lg shadow-emerald-100">
            <LuCircle size={18} />
            Solicitação Concluída
          </div>
        )}
      </div>
    </div>
  );
}
