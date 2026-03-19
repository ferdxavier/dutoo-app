import { getSiglaByCodigo, type SolicitacaoResponse } from "@dutoo/core";
import { LuArrowRight } from "react-icons/lu";

interface HeaderMesaProps {
  solicitacao: SolicitacaoResponse | undefined;
  numSolicitacao: string | undefined;
  setIsModalIndexSoliOpen: (value: boolean) => void;
}

export function HeaderMesa({
  solicitacao,
  setIsModalIndexSoliOpen,
  numSolicitacao,
}: HeaderMesaProps) {
  const situacaoFormatada = solicitacao?.situacao
    .replace(/_/g, " ")
    .replace(/[^\w\sÀ-ú]/gi, "")
    .toUpperCase();
  return (
    <>
      <section className="bg-white rounded-[28px] border border-slate-100 p-4 sm:p-5 shadow-sm flex flex-col gap-4">
        {/* 1. HEADER - Idêntico ao padrão estabelecido */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-50">
          <div className="flex items-center gap-3">
            <div className="relative">
              {/* SETA INDICADORA: Aparece apenas se NÃO houver solicitação */}
              {!solicitacao && (
                <div className="absolute -right-2 top-1/2 -translate-y-1/2 translate-x-full flex items-center gap-2 pointer-events-none animate-in fade-in slide-in-from-left-2 duration-500">
                  {/* Efeito de Ondulação (Ping) atrás do botão */}
                  <div className="absolute -left-13 top-1/2 -translate-y-1/2 w-12 h-12 bg-blue-400/30 rounded-xl animate-ping" />
                </div>
              )}

              <button
                onClick={() => setIsModalIndexSoliOpen(true)}
                className={`bg-slate-900 p-2.5 rounded-xl text-white hover:bg-blue-600 hover:scale-105 transition-all active:scale-90 shadow-lg ${
                  !solicitacao
                    ? "ring-4 ring-blue-500/20 shadow-blue-200"
                    : "shadow-slate-200"
                }`}
                title="Procure por nova solicitação"
              >
                <div className="flex items-center w-5 h-5 text-center">
                  <div className="flex flex-col gap-1 w-full">
                    <span className="h-0.5 w-full bg-white rounded-full"></span>
                    <span className="h-0.5 w-3/4 bg-white rounded-full"></span>
                    <span className="h-0.5 w-full bg-white rounded-full"></span>
                  </div>
                </div>
              </button>
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-800 tracking-tighter italic leading-none">
                <span className="text-blue-600 uppercase">
                  {solicitacao?.placa || "---"}
                </span>
                <span className="text-slate-300 font-light mx-1">|</span>
                {!solicitacao ? "---" : numSolicitacao}
              </h1>
              <div className="flex items-center mt-1 gap-2">
                <span
                  className={`h-2 w-2 rounded-full animate-pulse ${
                    solicitacao?.situacao?.toUpperCase() === "PENDENTE"
                      ? "bg-amber-500"
                      : "bg-green-500"
                  }`}
                />
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  {situacaoFormatada || "Status"}
                </span>
              </div>
            </div>
          </div>

          <div className="text-right">
            <p className="text-[8px] font-black text-slate-400 uppercase italic mb-0.5">
              Modalidade
            </p>
            {solicitacao && (
              <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-lg border border-blue-100 block">
                {solicitacao?.tipo === "1" ? "Normal" : "Art. 37 Inciso I"}
              </span>
            )}
          </div>
        </div>

        {/* 2. CONTEÚDO OTIMIZADO - Itinerário em cima no mobile, Saída e Qtd lado a lado */}
        <div className="bg-slate-50/50 px-4 pt-2 rounded-2xl border border-slate-50 flex flex-col gap-4">
          <div className="flex flex-wrap md:flex-row md:items-start gap-y-6 gap-x-10 md:gap-12">
            {/* Bloco Itinerário - Ocupa a largura total no mobile para evitar quebras estranhas */}
            <div className="flex flex-col w-full md:w-auto">
              <p className="text-[8px] font-black text-slate-400 uppercase -mb-2 italic">
                Itinerário
              </p>
              {solicitacao && (
                <div className="flex items-center gap-3 h-10">
                  <span className="text-[11px] font-black text-slate-800 uppercase">
                    {solicitacao?.detalhes?.viagem?.municipioOrigem?.split(
                      "-",
                    )[1] || "---"}
                    {solicitacao?.detalhes?.viagem?.ufOrigemCod &&
                      `-${getSiglaByCodigo(solicitacao.detalhes.viagem.ufOrigemCod)}`}
                  </span>
                  <LuArrowRight size={14} className="text-blue-500 shrink-0" />
                  <span className="text-[11px] font-black text-slate-800 uppercase">
                    {solicitacao?.detalhes?.viagem?.municipioDestino?.split(
                      "-",
                    )[1] || "---"}
                    {solicitacao?.detalhes?.viagem?.ufDestinoCod &&
                      `-${getSiglaByCodigo(solicitacao.detalhes.viagem.ufDestinoCod)}`}
                  </span>
                </div>
              )}
            </div>

            {/* Bloco Saída Prevista - Lado a lado com Passageiros no mobile */}
            <div className="flex flex-col min-w-30">
              <p className="text-[8px] font-black text-slate-400 uppercase italic">
                Saída Prevista
              </p>
              <div className="flex flex-col justify-center h-10">
                <p className="text-[11px] font-black text-slate-700 leading-none">
                  {solicitacao?.detalhes?.viagem?.dtInicio}
                </p>
                <p className="text-[11px] font-bold text-blue-500 mt-1 leading-none">
                  {solicitacao?.detalhes?.viagem?.hrInicio}
                </p>
              </div>
            </div>

            {/* Bloco Qtd. Passageiros - Lado a lado com Saída no mobile */}
            <div className="flex flex-col min-w-25">
              <p className="text-[8px] font-black text-slate-400 uppercase italic">
                Qtd. Passageiros
              </p>
              {solicitacao && (
                <div className="flex flex-col justify-center h-10">
                  <p className="text-[11px] font-black text-slate-700 leading-none">
                    {solicitacao?.detalhes?.viagem?.qtdePessoas || "0"}
                  </p>
                  <p className="text-[11px] font-bold text-slate-400 mt-1 leading-none uppercase">
                    Passageiros
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
