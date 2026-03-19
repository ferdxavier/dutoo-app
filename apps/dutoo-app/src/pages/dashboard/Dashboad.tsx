import { FooterSolicitacao } from "./components/FooterSolicitacao";
import { HeaderSolicitacao } from "./components/HeaderSolicitacao";
import { useDashboard } from "./useDashboard";

export const Dashboard = () => {
  const {
    user,
    selectedPlacas,
    situacao,
    streamSize,
    searchCard,
    searchPlacaFilter,
    lastUpdate,
    isStreaming,
    isFocused,
    filteredPlacasToSelect,
    filteredCards,
    isCollapsed,
    selectedItems,
    results,
    generateDocSolicitacaoId,
    toggleSelectItem,
    setSelectedPlacas,
    setSituacao,
    setStreamSize,
    setSearchCard,
    setSearchPlacaFilter,
    setIsFocused,

    handleDownloadPdf,
    handleConsultar,
  } = useDashboard();

  return (
    <div className="space-y-6 animate-in fade-in p-1 lg:p-4 duration-700">
      {/* 1. SEÇÃO DE FILTROS DA API */}
      <HeaderSolicitacao
        user={user}
        isCollapsed={isCollapsed}
        selectedPlacas={selectedPlacas}
        setSelectedPlacas={setSelectedPlacas}
        searchPlacaFilter={searchPlacaFilter}
        setSearchPlacaFilter={setSearchPlacaFilter}
        filteredPlacasToSelect={filteredPlacasToSelect}
        isFocused={isFocused}
        setIsFocused={setIsFocused}
        lastUpdate={lastUpdate}
        handleConsultar={handleConsultar}
        isStreaming={isStreaming}
        streamSize={streamSize}
        situacao={situacao}
        setSituacao={setSituacao}
        setStreamSize={setStreamSize}
      />

      {/* 2. BUSCA NOS CARDS (UI) */}
      <FooterSolicitacao
        filteredCards={filteredCards}
        results={results}
        handleDownloadPdf={handleDownloadPdf}
        generateDocSolicitacaoId={generateDocSolicitacaoId}
        isStreaming={isStreaming}
        streamSize={streamSize}
        searchCard={searchCard}
        setSearchCard={setSearchCard}
        selectedItems={selectedItems}
        toggleSelectItem={toggleSelectItem}
      />
    </div>
  );
};
