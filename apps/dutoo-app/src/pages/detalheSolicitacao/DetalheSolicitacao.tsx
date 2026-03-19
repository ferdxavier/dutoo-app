import BarraProgressoANTT from "../../components/barraProgresso/BarraProgresso";
import { ConfirmDialogAdditionalWork } from "../../components/dialog/ConfirmDialogAdditionalWork";
import { ConfirmDialog } from "../../components/dialog/ConfirmModal";
import { NavigationHeader } from "../../components/headerNavigator/NavigationHeader";
import { SolicitacaoIndexModal } from "../../components/solicitacaoIndex/SolicitacaoIndexModal";
import { useDashboard } from "../dashboard/useDashboard";
import { FormAddPassagerModal } from "./components/FormAddPassagerModal"; // ajuste o caminho
import { HeaderDetalheSolicitacao } from "./components/HeaderDetalheSolicitacao";
import { TablePassengerDetalheSolicitacao } from "./components/TablePassengerDetalheSolicitacao";
import { TransferDecisionModal } from "./components/TransferDecisionModal";
import { TransferPassengerModal } from "./components/TransferPassengerModal";
import { useDetalheSolicitacao } from "./useDetalheSolicitacao";

export const DetalheSolicitacao = () => {
  const {
    user,
    solicitacao,
    passageirosAPI,
    loadingPassageiros,
    isDeleting,
    isUpdatingPassenger,
    searchPassageiro,
    menuOpen,
    isModalOpenAddPassenger,
    isModalOpenUpdatePassenger,
    isTransferModalOpen,
    isDecisionOpen,
    dadosTransferencia,
    isModalIndexSoliOpen,
    progresso,
    isUpdatingScale,
    isUpdatingDtInicial,
    listaGlobalMotoristas,
    isPendente,
    isEmitida,
    idMotoristaEmFoco,
    filteredPassageiros,
    stats,
    modalConfirm,
    newPassenger,
    menuRef,
    modalEmitirSoliConfirm,
    isAddNewDriver,
    isAddNewPassenger,
    setModalEmitirSoliConfirm,
    navigate,
    setAnttIdUpdating,
    setSearchPassageiro,
    setMenuOpen,
    setIsModalOpenAddPassenger,
    setIsModalOpenUpdatePassenger,
    setIsTransferModalOpen,
    setIsDecisionOpen,
    setIsModalIndexSoliOpen,
    handleUpdateDataHora,
    handleIndexConfirm,
    handleUpdateQtdPessoas,
    handleUpdatePassenger,
    handleAddPassenger,
    handleOpenExcluirMotorista,
    handleUpdateMotorista,
    handleLimparTudo,
    handleExcluirPassageiro,
    handleExportCSVFromModel,
    handleSucessoTransferencia,
    handleExportPDF,
    setModalConfirm,
    setNewPassenger,
    buscarMotoristasUmaVez,
    handleLoadSolicitacaoDestino,
    handleEmitirViagem,
  } = useDetalheSolicitacao();

  const { handleDownloadPdf, generateDocSolicitacaoId } = useDashboard();

  return (
    <div className="space-y-3 animate-in fade-in p-1 lg:p-4 duration-500">
      <SolicitacaoIndexModal
        isOpen={isModalIndexSoliOpen}
        onClose={() => setIsModalIndexSoliOpen(false)}
        userPlacas={user?.placas || []}
        onConfirm={handleIndexConfirm}
      />
      {solicitacao && (
        <TransferPassengerModal
          isOpen={isTransferModalOpen}
          onClose={() => setIsTransferModalOpen(false)}
          placaOrigem={solicitacao.placa}
          solicitacaoOrigem={solicitacao.numSolicitacao}
          onSuccess={handleSucessoTransferencia}
          userPlacas={user?.placas || []}
        />
      )}

      <ConfirmDialogAdditionalWork
        modalConfirm={modalEmitirSoliConfirm}
        setModalConfirm={setModalEmitirSoliConfirm}
      />
      {/* 2. Modal de Decisão Visual */}
      <TransferDecisionModal
        isOpen={isDecisionOpen}
        placaDestino={dadosTransferencia?.placa || ""}
        onStay={() => {
          setIsDecisionOpen(false);
          // Não fazemos nada, o usuário continua onde estava. API poupada!
        }}
        onSwitch={handleLoadSolicitacaoDestino}
      />
      {/* RENDERIZAÇÃO DO MODAL */}
      {isModalOpenAddPassenger && (
        <FormAddPassagerModal
          newPassenger={newPassenger}
          setNewPassenger={setNewPassenger}
          setIsModalOpenAddPassenger={setIsModalOpenAddPassenger}
          handleAddPassenger={handleAddPassenger}
          isProcessing={isAddNewPassenger}
        />
      )}
      {isModalOpenUpdatePassenger && (
        <FormAddPassagerModal
          newPassenger={newPassenger}
          setNewPassenger={setNewPassenger}
          setIsModalOpenAddPassenger={setIsModalOpenUpdatePassenger}
          handleAddPassenger={handleUpdatePassenger}
          isProcessing={isUpdatingPassenger}
        />
      )}
      {/* MODAL CUSTOMIZADO - AJUSTE 2: ESTILIZAÇÃO E FECHAMENTO */}
      {modalConfirm.isOpen && (
        <ConfirmDialog
          modalConfirm={modalConfirm}
          setModalConfirm={setModalConfirm}
          showModal={modalConfirm.isOpen}
        />
      )}
      {progresso && progresso.vida === "ATIVA" && (
        <BarraProgressoANTT progresso={progresso} />
      )}

      <NavigationHeader
        backRoute={"/dashboard"}
        backLabel={"Painel Principal"}
        nextRoute={
          solicitacao?.situacao === "pendente"
            ? `/add-passenger${solicitacao?.numSolicitacao !== undefined ? `/${solicitacao?.numSolicitacao}` : ""}`
            : undefined
        }
        nextLabel={
          solicitacao?.situacao === "pendente" ? "Mesa de trabalho" : undefined
        }
      />

      {/* Header */}
      <HeaderDetalheSolicitacao
        solicitacao={solicitacao}
        setIsModalIndexSoliOpen={setIsModalIndexSoliOpen}
        handleUpdateDataHora={handleUpdateDataHora}
        handleUpdateQtdPessoas={handleUpdateQtdPessoas}
        isUpdatingDtInicial={isUpdatingDtInicial}
        listaGlobalMotoristas={listaGlobalMotoristas}
        isUpdatingScale={isUpdatingScale}
        buscarMotoristasUmaVez={buscarMotoristasUmaVez}
        handleUpdateMotorista={handleUpdateMotorista}
        handleOpenExcluirMotorista={handleOpenExcluirMotorista}
        idMotoristaEmFoco={idMotoristaEmFoco}
        isAddNewDriver={isAddNewDriver}
      />
      {/* 3. MANIFESTO */}
      <TablePassengerDetalheSolicitacao
        setModalEmitirSoliConfirm={setModalEmitirSoliConfirm}
        generateDocSolicitacaoId={generateDocSolicitacaoId}
        stats={stats}
        menuRef={menuRef}
        navigate={navigate}
        menuOpen={menuOpen}
        isEmitida={isEmitida}
        isPendente={isPendente}
        isUpdating={isUpdatingPassenger}
        isDeleting={isDeleting}
        setMenuOpen={setMenuOpen}
        solicitacao={solicitacao}
        passageirosAPI={passageirosAPI}
        setNewPassenger={setNewPassenger}
        handleExportPDF={handleExportPDF}
        handleLimparTudo={handleLimparTudo}
        searchPassageiro={searchPassageiro}
        handleDownloadPdf={handleDownloadPdf}
        setAnttIdUpdating={setAnttIdUpdating}
        loadingPassageiros={loadingPassageiros}
        filteredPassageiros={filteredPassageiros}
        setSearchPassageiro={setSearchPassageiro}
        setIsTransferModalOpen={setIsTransferModalOpen}
        handleExcluirPassageiro={handleExcluirPassageiro}
        handleExportCSVFromModel={handleExportCSVFromModel}
        setIsModalOpenAddPassenger={setIsModalOpenAddPassenger}
        setIsModalOpenUpdatePassenger={setIsModalOpenUpdatePassenger}
        handleEmitirViagem={handleEmitirViagem}
      />
    </div>
  );
};
