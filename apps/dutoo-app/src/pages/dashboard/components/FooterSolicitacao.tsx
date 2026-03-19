import { type SolicitacaoResponse } from "@dutoo/core";
import { LuSearch, LuX } from "react-icons/lu";
import { GridCardsSolicitacoes } from "./GridCardsSolicitacoes";
import { HamburguerOptionMenu } from "./HamburguerOptionMenu";

interface FooterSolicitacaoProps {
  filteredCards: SolicitacaoResponse[];
  results: SolicitacaoResponse[];
  generateDocSolicitacaoId: string | null;
  handleDownloadPdf: (placa: string, numSolicitacao: string) => Promise<void>;
  isStreaming: boolean;
  streamSize: number;
  searchCard: string;
  setSearchCard: (value: string) => void;
  selectedItems: string[];
  toggleSelectItem: (id: string) => void;
}

export function FooterSolicitacao({
  filteredCards,
  results,
  handleDownloadPdf,
  searchCard,
  setSearchCard,
  selectedItems,
  toggleSelectItem,
  generateDocSolicitacaoId,
}: FooterSolicitacaoProps) {
  return (
    <div className="flex flex-col gap-2.5 border-gray-200 tour-grid-cards">
      {results.length > 0 ? (
        <>
          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center gap-3 bg-white px-6 py-4 rounded-3xl border border-slate-100 shadow-sm focus-within:border-blue-200 transition-all">
              <LuSearch className="text-slate-400" size={18} />

              <input
                type="text"
                placeholder="Pesquisar nos resultados..."
                className="flex-1 bg-transparent border-none outline-none text-sm font-bold text-slate-700 placeholder:text-slate-300"
                value={searchCard}
                onChange={(e) => setSearchCard(e.target.value)}
              />

              {/* Ícone de Limpar (X) */}
              {searchCard.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSearchCard("")}
                  className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
                  title="Limpar pesquisa"
                >
                  <LuX size={18} />
                </button>
              )}
            </div>
            <HamburguerOptionMenu
              filteredCards={filteredCards}
              selectedItems={selectedItems}
            />
          </div>

          {filteredCards.length > 0 ? (
            <GridCardsSolicitacoes
              filteredCards={filteredCards}
              handleDownloadPdf={handleDownloadPdf}
              selectedItems={selectedItems}
              toggleSelectItem={toggleSelectItem}
              generateDocSolicitacaoId={generateDocSolicitacaoId}
            />
          ) : (
            <>
              <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-100 rounded-4xl">
                <div className="flex flex-col items-center gap-1 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <span className="text-[11px] font-black uppercase tracking-widest text-slate-500">
                    Nenhum resultado encontrado
                  </span>

                  {searchCard && (
                    <div className="flex items-center gap-2 bg-slate-100 px-3 py-1 rounded-full mt-2">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">
                        Busca:
                      </span>
                      <span className="text-[9px] font-black text-slate-600 truncate max-w-37.5">
                        "{searchCard}"
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 opacity-60">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
            <LuSearch className="text-slate-400" size={24} />
          </div>
          <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">
            Nenhum resultado encontrado
          </span>
        </div>
      )}
    </div>
  );
}
