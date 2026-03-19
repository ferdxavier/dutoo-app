import type {
  Passenger,
  PassengerResponse,
  SolicitacaoResponse,
} from "@dutoo/core";
import {
  LuBaby,
  LuLoader,
  LuPencil,
  LuSearch,
  LuUserMinus,
  LuUsers,
  LuX,
} from "react-icons/lu";
import type { ModalConfirmAdditionalWorkProps } from "../../../components/dialog/ConfirmDialogAdditionalWork";
import type { PassageiroStats } from "../../../utis/calculator/calculatorPassageiros";
import { OptionsMenuDetailsSoli } from "./OptionsMenuDetailsSoli";

export interface TablePassengerDetalheSolicitacaoProps {
  // Estados de Leitura
  solicitacao: SolicitacaoResponse | null;
  passageirosAPI: PassengerResponse[];
  filteredPassageiros: PassengerResponse[];
  stats: PassageiroStats;
  loadingPassageiros: boolean;
  isDeleting: string | null; // ID do passageiro sendo deletado
  isUpdating: boolean; // Global de atualização
  menuOpen: boolean;
  isPendente: boolean | undefined;
  isEmitida: boolean | undefined;
  searchPassageiro: string;
  setModalEmitirSoliConfirm: (value: ModalConfirmAdditionalWorkProps) => void;
  handleEmitirViagem: (
    solicitacao: SolicitacaoResponse | null,
  ) => Promise<void>;

  // Referências
  menuRef: React.RefObject<HTMLDivElement | null>;

  // Funções de Gerenciamento de Estado (Setters)
  setMenuOpen: (open: boolean) => void;
  setSearchPassageiro: (value: string) => void;
  setNewPassenger: (passenger: Passenger) => void;
  setAnttIdUpdating: (id: string | null) => void;

  // Controle de Modais
  setIsTransferModalOpen: (open: boolean) => void;
  setIsModalOpenAddPassenger: (open: boolean) => void;
  setIsModalOpenUpdatePassenger: (open: boolean) => void;

  // Funções de Ação e Negócio
  handleExportPDF: (
    solicitacao: SolicitacaoResponse | null,
    stats: PassageiroStats,
  ) => void;
  navigate: (path: string) => void;
  handleLimparTudo: () => void;
  handleDownloadPdf: (placa: string, numSolicitacao: string) => Promise<void>; // Geralmente mapeada para sua handleExportPDF
  handleExcluirPassageiro: (p: PassengerResponse) => void;
  handleExportCSVFromModel: (passageiros: Passenger[], text?: string) => void; // Geralmente mapeada para handleExportCSV
  generateDocSolicitacaoId: string | null;
}

export const TablePassengerDetalheSolicitacao = ({
  stats,
  menuRef,
  menuOpen,
  isEmitida,
  isPendente,
  isUpdating,
  isDeleting,
  setMenuOpen,
  solicitacao,
  passageirosAPI,
  setNewPassenger,
  handleExportPDF,
  handleLimparTudo,
  searchPassageiro,
  handleDownloadPdf,
  setAnttIdUpdating,
  loadingPassageiros,
  filteredPassageiros,
  setSearchPassageiro,
  setIsTransferModalOpen,
  handleExcluirPassageiro,
  handleExportCSVFromModel,
  setIsModalOpenAddPassenger,
  setIsModalOpenUpdatePassenger,
  setModalEmitirSoliConfirm,
  handleEmitirViagem,
  generateDocSolicitacaoId,
}: TablePassengerDetalheSolicitacaoProps) => {
  return (
    <>
      <section className="bg-white rounded-3xl border border-slate-100 shadow-sm relative">
        <div className="px-4 pt-5 pb-2 bg-slate-50/50 border-b border-slate-100 sm:flex items-center justify-between gap-4 relative rounded-t-3xl">
          {/* 'flex' ou 'block' por padrão (mobile). 'sm:hidden' esconde em telas maiores que 640px */}
          <div className="flex sm:hidden mb-2 relative flex-1 max-w-md">
            <LuSearch
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={14}
            />

            <input
              type="text"
              placeholder="Filtrar..."
              value={searchPassageiro}
              onChange={(e) => setSearchPassageiro(e.target.value)}
              /* pr-10 adicionado para o texto não ficar embaixo do ícone X */
              className="bg-white border border-slate-200 rounded-3xl pl-10 pr-10 py-3 text-xs font-bold w-full outline-none focus:border-slate-400 transition-all shadow-sm"
            />

            {/* Botão de Limpar (X) */}
            {searchPassageiro && (
              <button
                onClick={() => setSearchPassageiro("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-red-500 transition-colors"
              >
                <LuX size={14} />
              </button>
            )}
          </div>
          <div className="flex items-center justify-between w-full gap-3 sm:gap-6 shrink-0">
            <div className="flex gap-2">
              <span className="bg-white border px-3 py-3 min-w-24 rounded-full text-[10px] sm:text-xs font-black whitespace-nowrap gap-2 flex items-center">
                <LuUsers size={12} />
                Total: {stats.total}
              </span>
              {stats.criancas > 0 && (
                <span className="bg-amber-50 border border-amber-400 min-w-24 text-amber-600 px-3 py-3 rounded-full text-[10px] sm:text-xs font-black flex items-center gap-1">
                  <LuBaby size={12} /> Colo: {stats.criancas}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 flex-1 justify-end">
              {/* A classe 'hidden' esconde no mobile. 'sm:block' (ou flex) mostra acima de 640px */}
              <div className="hidden sm:block relative flex-1 w-full">
                <LuSearch
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={14}
                />
                <input
                  type="text"
                  placeholder="Filtrar..."
                  value={searchPassageiro}
                  onChange={(e) => setSearchPassageiro(e.target.value)}
                  className="bg-white border border-slate-200 rounded-3xl pl-10 pr-4 py-3 text-xs font-bold w-full outline-none focus:border-slate-400 transition-all shadow-sm"
                />
                {/* Botão de Limpar (X) */}
                {searchPassageiro && (
                  <button
                    onClick={() => setSearchPassageiro("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <LuX size={14} />
                  </button>
                )}
              </div>
              <OptionsMenuDetailsSoli
                menuRef={menuRef}
                setMenuOpen={setMenuOpen}
                generateDocSolicitacaoId={generateDocSolicitacaoId}
                menuOpen={menuOpen}
                isPendente={isPendente}
                setNewPassenger={setNewPassenger}
                solicitacao={solicitacao}
                passageirosAPI={passageirosAPI}
                isEmitida={isEmitida}
                stats={stats}
                setIsModalOpenAddPassenger={setIsModalOpenAddPassenger}
                handleLimparTudo={handleLimparTudo}
                handleExportCSVFromModel={handleExportCSVFromModel}
                handleExportPDF={handleExportPDF}
                handleDownloadPdf={handleDownloadPdf}
                setIsTransferModalOpen={setIsTransferModalOpen}
                setModalEmitirSoliConfirm={setModalEmitirSoliConfirm}
                handleEmitirViagem={handleEmitirViagem}
              />
            </div>
          </div>
        </div>

        <div className="hidden lg:grid grid-cols-12 gap-4 px-2 py-3 bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
          <div className="col-span-1 text-center">#</div>
          <div className="col-span-5">Nome Completo</div>
          <div className="col-span-3">Documento / Órgão</div>
          <div className="col-span-2">Situação</div>
          {isPendente && <div className="col-span-1 text-center">Ações</div>}
        </div>

        <div className="divide-y divide-slate-50">
          {loadingPassageiros ? (
            <div className="p-20 flex flex-col items-center justify-center gap-3">
              <LuLoader size={32} className="text-slate-300 animate-spin" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Sincronizando com ANTT...
              </span>
            </div>
          ) : filteredPassageiros.length > 0 ? (
            filteredPassageiros.map((p, idx) => (
              <div
                key={idx}
                className="px-2 py-3 grid grid-cols-[auto_1fr_auto] items-center gap-x-2 lg:grid lg:grid-cols-12 lg:gap-4 border-b border-slate-50 last:border-0"
              >
                <div className="flex items-center justify-center font-bold text-slate-300 text-xs min-w-6 lg:col-span-1 text-center">
                  {idx + 1}
                </div>
                <div className="flex flex-col lg:grid lg:grid-cols-10 lg:col-span-10 lg:items-center lg:gap-4">
                  <div className="lg:col-span-5 flex items-center gap-2">
                    <span className="text-[12px] font-black text-slate-800 uppercase truncate">
                      {p.nome}
                    </span>
                    {(p.criancaColo?.toUpperCase() === "SIM" ||
                      p.nome?.includes("(C)")) && (
                      <span className="bg-amber-50 border border-amber-100 text-amber-600 px-3 py-1 rounded-full text-[10px] sm:text-xs font-black flex items-center gap-1">
                        <LuBaby size={12} /> Colo
                      </span>
                    )}
                  </div>
                  <div className="lg:col-span-3 text-[10px] font-bold text-slate-600 uppercase">
                    {p.numeroDoc}{" "}
                    <span className="text-slate-400">
                      ({p.tipoDoc}/{p.orgao})
                    </span>
                  </div>
                  <div className="lg:col-span-2">
                    <span className="text-[10px] font-black uppercase text-slate-400 lg:text-slate-500">
                      {p.situacao || "OK"}
                    </span>
                  </div>
                </div>
                {isPendente && (
                  <div className="flex gap-2">
                    <div className="flex items-center justify-center min-w-8 lg:col-span-1">
                      <button
                        disabled={isUpdating}
                        onClick={() => {
                          setIsModalOpenUpdatePassenger(true);
                          setAnttIdUpdating(p.idAntt || null);
                          setNewPassenger({
                            idAntt: p.idAntt,
                            nome: p.nome,
                            situacao: p.situacao,
                            tipoDoc: p.tipoDoc,
                            orgao: p.orgao,
                            numeroDoc: p.numeroDoc,
                            criancaColo: p.criancaColo,
                            telefone: p.telefone,
                          });
                        }}
                        className={`p-2 transition-colors active:scale-95 ${isUpdating ? "text-slate-200 cursor-not-allowed" : "text-slate-300 hover:text-blue-500"}`}
                      >
                        {isUpdating ? (
                          <LuLoader size={18} className="animate-spin" />
                        ) : (
                          <LuPencil size={18} />
                        )}
                      </button>
                    </div>
                    <div className="flex items-center justify-center min-w-8 lg:col-span-1">
                      <button
                        disabled={!!isDeleting}
                        onClick={() => handleExcluirPassageiro(p)}
                        className={`p-2 transition-colors active:scale-95 ${isDeleting === p.idAntt ? "text-slate-200 cursor-not-allowed" : "text-slate-300 hover:text-red-500"}`}
                      >
                        {isDeleting === p.idAntt ? (
                          <LuLoader size={18} className="animate-spin" />
                        ) : (
                          <LuUserMinus size={18} />
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="p-10 text-center text-[10px] font-black text-slate-300 uppercase tracking-widest">
              Nenhum passageiro encontrado
            </div>
          )}
        </div>
      </section>
    </>
  );
};
