import { LuLoader, LuUserPlus, LuX, LuZap } from "react-icons/lu";

// Types e Services

// Componentes
import BarraProgressoANTT from "../../components/barraProgresso/BarraProgresso";
import { NavigationHeader } from "../../components/headerNavigator/NavigationHeader";
import { SolicitacaoIndexModal } from "../../components/solicitacaoIndex/SolicitacaoIndexModal";
import { FormAddPassagerModal } from "../detalheSolicitacao/components/FormAddPassagerModal";
import { AcessDeniedSolicitacaoModal } from "./components/AcessDeniedSolicitacaoModal";
import { ConfirmSyncPassengerModal } from "./components/ConfirmSyncPassengerModal";
import { ConfirmTravaIAModal } from "./components/ConfirmTravaIAModal";
import { HeaderMesa } from "./components/HeaderMesa";
import { MenuOptionsMesa } from "./components/MenuOptionsMesa";
import { TablePreviewRascunho } from "./components/TablePreviewRascunho";
import { useMesaTrabalho } from "./useMesaTrabalho";

export function MesaTrabalho() {
  const {
    numSolicitacao,
    user,
    solicitacao,
    csvPassageiros,
    isDigitalizando,
    isExtracting,
    isModalOpenAddPasseger,
    showConfirmModal,
    showOptions,
    isModalIndexSoliOpen,
    progresso,
    showIAModal,
    newPassenger,
    qtdePessoasMeta,
    stats,
    isProcessingPassenger,
    setCsvPassageiros,
    setIsModalOpenAddPassenger,
    setShowConfirmModal,
    setShowOptions,
    setIsModalIndexSoliOpen,
    setShowIAModal,
    setNewPassenger,
    handleCloseModalPassenger,
    handleEditPassegerFromDigitalizacao,
    rolarParaBase,
    handleExportCSVFromText,
    handleDownloadCSVATF,
    handleExtrairPassageirosIA,
    handleCsvImport,
    handleFinalizarDigitalizacao,
    handleAddPassengerToDraft,
    handleDeletePassenger,
    handleCopyPrompt,
    handleIndexConfirm,
  } = useMesaTrabalho();

  return (
    <div className=" p-1 lg:p-4 animate-in fade-in duration-500">
      {/* MODAL INDEX SOLICITAÇÃO */}
      <div id="scroll-top-anchor" />
      <SolicitacaoIndexModal
        isOpen={isModalIndexSoliOpen}
        onClose={() => setIsModalIndexSoliOpen(false)}
        userPlacas={user?.placas || []}
        onConfirm={handleIndexConfirm}
      />
      {/* MODAL DE TRAVA DE IA */}
      {showIAModal && (
        <ConfirmTravaIAModal
          handleExtrairPassageirosIA={handleExtrairPassageirosIA}
          setShowIAModal={setShowIAModal}
        />
      )}
      {/* VERIFICAÇÃO DE STATUS: APENAS PENDENTE PODE MANIPULAR */}
      {solicitacao && solicitacao.situacao?.toUpperCase() !== "PENDENTE" && (
        <AcessDeniedSolicitacaoModal solicitacao={solicitacao} />
      )}
      {/** Progresso de digitalizacao */}
      {progresso && <BarraProgressoANTT progresso={progresso} />}
      <NavigationHeader
        backRoute={`/details${solicitacao?.numSolicitacao !== undefined ? `/${solicitacao?.numSolicitacao}` : ""}`}
        backLabel={"Detalhe"}
        nextRoute={`/dashboard`}
        nextLabel={"Painel Principal"}
      />
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 mb-2">
          {/* Header Estilo Card */}
          <HeaderMesa
            numSolicitacao={numSolicitacao}
            setIsModalIndexSoliOpen={setIsModalIndexSoliOpen}
            solicitacao={solicitacao}
          />
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            {/* CABEÇALHO EXTERNO: No Rascunho e Opções (FORA E ACIMA) */}
            <div className="flex items-end-safe justify-between px-2">
              <div className="flex mb-2 gap-2">
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest leading-none">
                  Rascunho: {stats.total}
                </span>
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest leading-none">
                  Solicitação: {qtdePessoasMeta}
                </span>
                {csvPassageiros.length > 0 && (
                  <div
                    onClick={rolarParaBase}
                    className="flex items-center text-blue-600 animate-bounce text-[12px] -mt-0.5 font-bold whitespace-nowrap cursor-pointer"
                  >
                    <span className="mr-1">↓ pré-visualização</span>
                  </div>
                )}
              </div>

              <MenuOptionsMesa
                csvPassageiros={csvPassageiros}
                isDigitalizando={isDigitalizando}
                showOptions={showOptions}
                handleCopyPrompt={handleCopyPrompt}
                handleCsvImport={handleCsvImport}
                handleDownloadCSVATF={handleDownloadCSVATF}
                handleDownloadCSVEspelho={(e) =>
                  handleExportCSVFromText(
                    e,
                    `Lista_passageiros_${solicitacao?.placa}_${solicitacao?.numSolicitacao}.csv`,
                  )
                }
                setShowOptions={setShowOptions}
              />
            </div>
            {/* ÁREA DE INPUT (CONTAINER COM BORDA) */}
            <div className="flex flex-col border-2 border-slate-300 rounded-4xl overflow-hidden bg-white shadow-sm focus-within:border-blue-200 transition-all">
              <div className="relative group">
                {/* TEXTAREA: Escondido visualmente (opacity 0) mas ainda no DOM enquanto extrai */}
                <textarea
                  rows={5}
                  disabled={isExtracting}
                  value={csvPassageiros}
                  onChange={(e) => setCsvPassageiros(e.target.value)}
                  placeholder="Cole nomes e documentos ou anexe até 5 arquivos..."
                  className={`w-full px-5 py-4 font-mono text-xs outline-none resize-none italic bg-transparent text-slate-700 placeholder:text-slate-300 transition-opacity duration-300 ${
                    isExtracting
                      ? "opacity-0 pointer-events-none"
                      : "opacity-100"
                  }`}
                />

                {/* SKELETON: Aparece apenas quando isExtracting === true */}
                {isExtracting && (
                  <div className="absolute inset-0 top-0 left-0 w-full h-[calc(100%-45px)] px-5 py-6 flex flex-col gap-3 animate-pulse bg-white/50 backdrop-blur-[1px]">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-24 bg-slate-200 rounded-full" />
                      <div className="h-2 w-32 bg-slate-100 rounded-full" />
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full" />
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-40 bg-slate-200 rounded-full" />
                      <div className="h-2 w-16 bg-slate-100 rounded-full" />
                    </div>
                    <div className="h-2 w-3/4 bg-slate-50 rounded-full" />

                    {/* Texto flutuante de status */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-[10px] font-black uppercase tracking-widest text-blue-500 bg-white px-3 py-1 rounded-full shadow-sm border border-blue-50">
                        IA Analisando Documentos...
                      </span>
                    </div>
                  </div>
                )}

                {csvPassageiros && !isExtracting && (
                  <button
                    onClick={() => setCsvPassageiros("")}
                    className="absolute right-4 top-4 p-2.5 bg-slate-100 hover:bg-red-500 hover:text-white text-slate-400 rounded-xl transition-all shadow-sm active:scale-95"
                  >
                    <LuX size={16} />
                  </button>
                )}

                {/* RODAPÉ INTERNO: Processar e Anexar */}
                {/*
                  <div className="flex flex-col sm:flex-row items-center justify-between bg-slate-50/80 px-5 py-2 gap-4 border-t border-slate-100">
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <button
                      disabled={
                        isExtracting ||
                        (arquivosSelecionados.length === 0 &&
                          csvPassageiros.length === 0) ||
                        !solicitacao
                      }
                      onClick={handleExtrairPassageirosIA}
                      className="flex-1 sm:flex-none flex items-center justify-center gap-2 pl-4 pr-6 py-2.5 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase hover:bg-blue-600 disabled:opacity-50 transition-all shadow-md"
                    >
                      {isExtracting ? (
                        <LuLoader className="animate-spin" size={14} />
                      ) : (
                        <LuZap size={14} />
                      )}{" "}
                      {isExtracting ? "Extraindo..." : "Processar com IA"}
                    </button>

                    <label
                      className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-white border border-slate-200 rounded-xl text-[10px] ${
                        arquivosSelecionados.length === 5 || isExtracting
                          ? "text-slate-300 pointer-events-none"
                          : "text-slate-600"
                      } font-black uppercase cursor-pointer hover:border-blue-300 hover:text-blue-600 transition-all shadow-sm`}
                    >
                      <LuPaperclip size={14} /> Anexar (
                      {arquivosSelecionados.length}/5)
                      <input
                        type="file"
                        multiple
                        disabled={
                          arquivosSelecionados.length === 5 || isExtracting
                        }
                        className="hidden"
                        accept="image/*,.pdf"
                        onChange={handleFileChange}
                      />
                    </label>
                  </div>

           
                  <div className="flex flex-wrap gap-2 w-full sm:w-auto justify-center sm:justify-end">
                    {arquivosSelecionados.map((file, i) => (
                      <div
                        key={i}
                        className={`flex items-center justify-between gap-1.5 px-2 py-1 border rounded-lg min-w-25 sm:min-w-0 transition-colors ${
                          isExtracting
                            ? "bg-slate-50 border-slate-100 text-slate-300"
                            : "bg-blue-50 border-blue-100 text-blue-600"
                        }`}
                      >
                        <span className="text-[9px] font-black truncate max-w-18 sm:max-w-20 uppercase italic">
                          {file.name}
                        </span>
                        {!isExtracting && (
                          <button
                            onClick={() =>
                              setArquivosSelecionados((prev) =>
                                prev.filter((_, idx) => idx !== i),
                              )
                            }
                            className="hover:text-red-500"
                          >
                            <LuX size={10} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                */}
              </div>
            </div>
          </div>
          {/* AÇÕES */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => setShowConfirmModal(true)}
              disabled={stats.total === 0 || isDigitalizando || !solicitacao}
              className="flex py-4 bg-emerald-600 text-white rounded-[28px] font-black uppercase text-[11px] hover:bg-emerald-700 shadow-xl shadow-emerald-100 disabled:opacity-30 italic transition-all justify-center items-center gap-2 active:scale-95"
            >
              {isDigitalizando ? (
                <LuLoader className="animate-spin" size={20} />
              ) : (
                <LuZap size={20} />
              )}{" "}
              Digitalizar Tudo na ANTT
            </button>
            <button
              onClick={() => {
                setNewPassenger({
                  nome: "",
                  situacao: "Brasileiro Maior",
                  tipoDoc: "Carteira de Identidade",
                  orgao: "SSP",
                  numeroDoc: "",
                  criancaColo: "NAO",
                  telefone: "",
                });
                setIsModalOpenAddPassenger(true);
              }}
              className="flex py-4 bg-white border-2 border-dashed border-slate-200 text-slate-500 rounded-[28px] font-black uppercase text-[11px] hover:border-blue-400 hover:text-blue-600 transition-all justify-center items-center gap-2 group"
            >
              <LuUserPlus
                size={20}
                className="group-hover:scale-110 transition-transform"
              />{" "}
              Adicionar Manualmente
            </button>
          </div>
        </div>
        {/* TABELA */}
        <TablePreviewRascunho
          csvPassageiros={csvPassageiros}
          handleDeletePassenger={handleDeletePassenger}
          handleEditPassegerFromDigitalizacao={
            handleEditPassegerFromDigitalizacao
          }
        />
      </div>
      {/* MODAL DE CONFIRMAÇÃO */}
      {showConfirmModal && (
        <ConfirmSyncPassengerModal
          // Passamos a função que já lida com o envio
          handleFinalizarDigitalizacao={handleFinalizarDigitalizacao}
          setShowConfirmModal={setShowConfirmModal}
          stats={stats}
          meta={qtdePessoasMeta}
          podeComplementar={!!user?.complementaPassageiro}
        />
      )}
      {isModalOpenAddPasseger && (
        <FormAddPassagerModal
          newPassenger={newPassenger}
          setNewPassenger={setNewPassenger}
          setIsModalOpenAddPassenger={handleCloseModalPassenger}
          handleAddPassenger={handleAddPassengerToDraft}
          isProcessing={isProcessingPassenger}
        />
      )}
      <div id="scroll-anchor" className="h-2 w-full" />
    </div>
  );
}
