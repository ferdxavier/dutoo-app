import {
  getSiglaByCodigo,
  type Motorista,
  type MotoristaUpdateViagem,
  type SolicitacaoResponse,
} from "@dutoo/core";
import { LuArrowRight } from "react-icons/lu";
import { DataHoraViagemEditavel } from "./DataHoraViagemEditavel";
import { MotoristaCardEditavel } from "./MotoristaCardEditavel";
import { QtdPessoasViagemEditavel } from "./QtdPessoasViagemEditavel";

interface HeaderDetalheSolicitacaoProps {
  solicitacao: SolicitacaoResponse | null;
  setIsModalIndexSoliOpen: (value: boolean) => void;
  handleUpdateDataHora: (dados: {
    dtInicio: string;
    hrInicio: string;
  }) => Promise<void>;
  handleUpdateQtdPessoas: (novaQtd: number) => Promise<void>;
  isUpdatingDtInicial: boolean;
  listaGlobalMotoristas: Motorista[];
  isUpdatingScale: boolean;
  buscarMotoristasUmaVez: () => Promise<void>;
  handleUpdateMotorista: (novoMoto: MotoristaUpdateViagem) => Promise<void>;
  handleOpenExcluirMotorista: (
    index: number,
    motorista: Motorista,
  ) => Promise<void>;
  isAddNewDriver: boolean;
  idMotoristaEmFoco: string | null;
}

export function HeaderDetalheSolicitacao({
  solicitacao,
  setIsModalIndexSoliOpen,
  handleUpdateDataHora,
  handleUpdateQtdPessoas,
  isUpdatingDtInicial,
  listaGlobalMotoristas,
  isUpdatingScale,
  buscarMotoristasUmaVez,
  handleUpdateMotorista,
  handleOpenExcluirMotorista,
  idMotoristaEmFoco,
  isAddNewDriver,
}: HeaderDetalheSolicitacaoProps) {
  const situacaoFormatada = solicitacao?.situacao
    .replace(/_/g, " ")
    .replace(/[^\w\sÀ-ú]/gi, "")
    .toUpperCase();
  return (
    <>
      <div className="bg-white rounded-[28px] border border-slate-100 p-4 sm:p-5 shadow-sm flex flex-col gap-4">
        {/* 1. HEADER - Identificação e Modalidade */}
        <section className="flex items-center justify-between pb-3 border-b border-slate-50">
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
                {!solicitacao ? "---" : solicitacao.numSolicitacao}
              </h1>
              <div className="flex items-center mt-1 gap-2">
                <span
                  className={`h-2 w-2 rounded-full animate-pulse ${solicitacao?.situacao?.toUpperCase() === "PENDENTE" ? "bg-amber-500" : "bg-green-500"}`}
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
                {!solicitacao
                  ? "N/A"
                  : solicitacao?.tipo === "1"
                    ? "Normal"
                    : "Art. 37 Inciso I"}
              </span>
            )}
          </div>
        </section>

        {/* 2. GRID OTIMIZADO - Divisão 7/12 e 5/12 */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* COLUNA ESQUERDA: TUDO SOBRE A VIAGEM (Itinerário, Contratante, Logística) */}
          <div className="lg:col-span-7 bg-slate-50/50 p-4 rounded-2xl border border-slate-50 flex flex-col gap-4">
            {/* Linha 1: Itinerário e Contratante */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-[8px] font-black text-slate-400 uppercase italic mb-2">
                  Itinerário
                </p>
                {solicitacao && (
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-black text-slate-800 uppercase">
                      {solicitacao?.detalhes?.viagem?.municipioOrigem &&
                        solicitacao?.detalhes?.viagem.municipioOrigem.split(
                          "-",
                        )[1]}
                      {solicitacao?.detalhes?.viagem?.ufOrigemCod &&
                        `-${getSiglaByCodigo(solicitacao?.detalhes?.viagem?.ufOrigemCod)}`}
                    </span>
                    <LuArrowRight
                      size={14}
                      className="text-blue-500 shrink-0"
                    />
                    <span className="text-[11px] font-black text-slate-800 uppercase">
                      {solicitacao?.detalhes?.viagem?.municipioDestino &&
                        solicitacao?.detalhes?.viagem.municipioDestino.split(
                          "-",
                        )[1]}
                      {solicitacao?.detalhes?.viagem?.ufDestinoCod &&
                        `-${getSiglaByCodigo(solicitacao?.detalhes?.viagem?.ufDestinoCod)}`}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <p className="text-[8px] font-black text-slate-400 uppercase italic mb-1">
                  Contratante
                </p>
                {solicitacao && (
                  <>
                    <p className="text-[13px] font-black text-slate-800 uppercase leading-tight line-clamp-1">
                      {solicitacao?.detalhes?.contratante?.nome}
                    </p>
                    <p className="text-[10px] font-bold text-slate-400">
                      {solicitacao?.detalhes?.contratante?.tipoDoc === "1"
                        ? "CNPJ "
                        : "CPF "}
                      {solicitacao?.detalhes?.contratante?.documento}
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Linha 2 (Diferencial): Saída e Passageiros integrados */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-10 items-start">
              {/* Container Saída */}
              <div className="flex flex-col min-w-32.5">
                <p className="text-[8px] font-black text-slate-400 uppercase italic mb-1.5">
                  Saída Prevista
                </p>
                {/* min-h garante que quando abrir os inputs, a div pai não mude de tamanho */}
                {solicitacao && (
                  <div className="min-h-10.5 flex items-start">
                    <DataHoraViagemEditavel
                      dtInicio={solicitacao?.detalhes?.viagem?.dtInicio!}
                      hrInicio={solicitacao?.detalhes?.viagem?.hrInicio!}
                      editable={
                        solicitacao?.situacao?.toUpperCase() === "PENDENTE"
                      }
                      onSave={handleUpdateDataHora}
                    />
                  </div>
                )}
              </div>

              {/* Container Passageiros */}
              <div className="flex flex-col min-w-32.5">
                <p className="text-[8px] font-black text-slate-400 uppercase italic mb-1.5">
                  Qtd. Passageiros
                </p>
                {solicitacao && (
                  <div className="min-h-10.5 flex items-start">
                    <QtdPessoasViagemEditavel
                      quantidade={
                        solicitacao?.detalhes?.viagem?.qtdePessoas || 0
                      }
                      onSave={handleUpdateQtdPessoas}
                      isLoadingGlobal={isUpdatingDtInicial}
                      editable={
                        solicitacao?.situacao?.toUpperCase() === "PENDENTE"
                      }
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* COLUNA DIREITA: ESCALA DE MOTORISTAS */}
          <div className="lg:col-span-5 bg-blue-50/20 px-4 pt-2 p-3 rounded-2xl border border-blue-100/30">
            <div className="flex justify-between items-center mb-2">
              <p className="text-[8px] font-black text-blue-500 uppercase italic tracking-widest">
                Escala de Motoristas
              </p>
              <span className="text-[10px] font-bold text-blue-600 bg-white px-2 py-0.5 mt-1 rounded-lg border border-blue-100">
                {solicitacao?.detalhes?.motoristas?.length || 0}/3
              </span>
            </div>
            {solicitacao && (
              <div className="flex flex-col gap-1.5">
                {solicitacao?.detalhes?.motoristas?.map((motoSoli, idx) => {
                  return (
                    <div key={motoSoli.id || idx} className="h-8.5">
                      <MotoristaCardEditavel
                        index={idx + 1}
                        motoristaAtual={motoSoli}
                        placa={solicitacao?.placa || ""}
                        numSolicitacao={solicitacao?.numSolicitacao || ""}
                        jaEscalados={
                          solicitacao?.detalhes?.motoristas?.map((m) => m.id) ||
                          []
                        }
                        disponiveisGlobal={listaGlobalMotoristas}
                        isLoadingGlobal={isUpdatingScale}
                        isActionLoading={
                          idMotoristaEmFoco === String(motoSoli.id)
                        } // Passa true apenas para o card certo
                        onSolicitarBusca={buscarMotoristasUmaVez}
                        onSave={handleUpdateMotorista}
                        isAddNewDriver={false}
                        editable={
                          solicitacao?.situacao?.toUpperCase() === "PENDENTE"
                        }
                        onDelete={async (index) =>
                          handleOpenExcluirMotorista(index, motoSoli)
                        }
                      />
                    </div>
                  );
                })}

                {/* CARD DE ADIÇÃO */}
                {(solicitacao?.detalhes?.motoristas?.length || 0) < 3 &&
                  solicitacao?.situacao?.toUpperCase() === "PENDENTE" && (
                    <div key="card-adicao-fixo" className="h-9">
                      <MotoristaCardEditavel
                        index={
                          (solicitacao?.detalhes?.motoristas?.length || 0) + 1
                        }
                        motoristaAtual={undefined}
                        placa={solicitacao?.placa || ""}
                        numSolicitacao={solicitacao?.numSolicitacao || ""}
                        jaEscalados={
                          solicitacao?.detalhes?.motoristas?.map((m) => m.id) ||
                          []
                        }
                        editable={true}
                        disponiveisGlobal={listaGlobalMotoristas}
                        isLoadingGlobal={isUpdatingScale}
                        isAddNewDriver={isAddNewDriver}
                        isActionLoading={isAddNewDriver}
                        onSolicitarBusca={buscarMotoristasUmaVez}
                        onSave={handleUpdateMotorista}
                      />
                    </div>
                  )}
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
