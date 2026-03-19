import { useEffect, useState, type RefObject } from "react";
import toast from "react-hot-toast";
import {
  LuDownload,
  LuFileSpreadsheet,
  LuFileText,
  LuListPlus,
  LuLoaderCircle,
  LuMoveHorizontal,
  LuSettings2,
  LuStamp,
  LuTrash2,
  LuUserPlus,
} from "react-icons/lu";
import { useNavigate } from "react-router-dom";
import type { ModalConfirmAdditionalWorkProps } from "../../../components/dialog/ConfirmDialogAdditionalWork";

import type { SolicitacaoResponse } from "@dutoo/core";
import type { PassengerResponse } from "@dutoo/core/src/entities/antt/passenger";
import type { PassageiroStats } from "../../../utis/calculator/calculatorPassageiros";

interface OptionsMenuDetailsSoliProps {
  menuRef: RefObject<HTMLDivElement | null>;
  setMenuOpen: (value: boolean) => void;
  menuOpen: boolean;
  isPendente: boolean | undefined;
  setNewPassenger: (passageiro: PassengerResponse) => void;
  solicitacao: SolicitacaoResponse | null;
  passageirosAPI: PassengerResponse[];
  isEmitida: boolean | undefined;
  stats: PassageiroStats;
  setIsModalOpenAddPassenger: (value: boolean) => void;
  handleLimparTudo: () => void;
  handleExportCSVFromModel: (
    passageiros: PassengerResponse[],
    nomeArquivo?: string,
  ) => void;
  handleExportPDF: (
    solicitacao: SolicitacaoResponse | null,
    stats: PassageiroStats,
  ) => void;
  handleDownloadPdf: (placa: string, numSolicitacao: string) => Promise<void>;
  setIsTransferModalOpen: (value: boolean) => void;
  setModalEmitirSoliConfirm: (value: ModalConfirmAdditionalWorkProps) => void;
  handleEmitirViagem: (
    solicitacao: SolicitacaoResponse | null,
  ) => Promise<void>;
  generateDocSolicitacaoId: string | null;
}

export function OptionsMenuDetailsSoli({
  menuRef,
  setMenuOpen,
  menuOpen,
  isPendente,
  setNewPassenger,
  solicitacao,
  passageirosAPI,
  isEmitida,
  stats,
  setIsModalOpenAddPassenger,
  handleLimparTudo,
  handleExportCSVFromModel,
  handleExportPDF,
  handleDownloadPdf,
  setIsTransferModalOpen,
  setModalEmitirSoliConfirm,
  handleEmitirViagem,
  generateDocSolicitacaoId,
}: OptionsMenuDetailsSoliProps) {
  const navigate = useNavigate();

  // Lógica de posicionamento adicionada
  const [dropUp, setDropUp] = useState(false);

  useEffect(() => {
    if (menuOpen && menuRef.current) {
      const rect = menuRef.current.getBoundingClientRect();
      const espacoAbaixo = window.innerHeight - rect.bottom;
      // Se houver menos de 350px de espaço abaixo, abre para cima
      if (espacoAbaixo < 350) {
        setDropUp(true);
      } else {
        setDropUp(false);
      }
    }
  }, [menuOpen, menuRef]);

  return (
    <>
      <div className="relative shrink-0" ref={menuRef}>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="px-4 py-3 bg-slate-900 text-white rounded-3xl font-black uppercase text-[10px] flex items-center gap-2 italic hover:bg-slate-800 transition-all shadow-sm outline-none active:scale-95"
        >
          <LuSettings2 size={13} /> Opções
        </button>

        {menuOpen && (
          <div
            className={`absolute right-0 w-56 bg-white border border-slate-200 rounded-2xl shadow-2xl z-498 overflow-hidden animate-in fade-in zoom-in-95 duration-200 ${
              dropUp
                ? "bottom-full mb-2 origin-bottom"
                : "top-full mt-2 origin-top"
            }`}
          >
            <div className="py-1">
              {isPendente && (
                <button
                  onClick={() => {
                    setNewPassenger({
                      idAntt: "",
                      nome: "",
                      situacao: "Brasileiro Maior",
                      tipoDoc: "Carteira de Identidade",
                      orgao: "SSP",
                      numeroDoc: "",
                      criancaColo: "NAO",
                      telefone: "",
                    });
                    setMenuOpen(false);
                    setIsModalOpenAddPassenger(true);
                  }}
                  className="w-full px-4 py-3 text-left hover:bg-slate-50 flex items-center gap-3 transition-colors"
                >
                  <LuUserPlus size={14} className="text-green-600" />
                  <span className="text-[10px] font-black uppercase">
                    Adicionar um
                  </span>
                </button>
              )}
              {isPendente && (
                <button
                  onClick={() =>
                    navigate(
                      `/solicitacao/adicionar/${solicitacao?.numSolicitacao}`,
                    )
                  }
                  className="w-full px-4 py-3 text-left hover:bg-slate-50 flex items-center gap-3 transition-colors"
                >
                  <LuListPlus size={15} className="text-green-600" />
                  <span className="text-[10px] font-black uppercase">
                    Adicionar vários
                  </span>
                </button>
              )}
              {isPendente && passageirosAPI.length > 0 && (
                <button
                  onClick={handleLimparTudo}
                  className="w-full px-4 py-3 text-left hover:bg-red-50 flex items-center gap-3 "
                >
                  <LuTrash2 size={14} className="text-red-600" />
                  <span className="text-[10px] font-black text-red-600 uppercase">
                    Excluir Todos
                  </span>
                </button>
              )}
              {passageirosAPI.length > 0 && (
                <button
                  onClick={() =>
                    passageirosAPI.length > 0 &&
                    handleExportCSVFromModel(
                      passageirosAPI,
                      `Lista_passageiros_${solicitacao?.placa}_${solicitacao?.numSolicitacao}.csv`,
                    )
                  }
                  className={`w-full px-4 py-3 text-left flex items-center gap-3 border-t border-slate-50 hover:bg-slate-50`}
                >
                  <LuFileSpreadsheet size={14} className="text-blue-600" />
                  <span className="text-[10px] font-black uppercase">
                    Exportar CSV
                  </span>
                </button>
              )}
              <button
                onClick={() => {
                  if (!solicitacao || !solicitacao.detalhes) return; // Segurança extra

                  setMenuOpen(false);

                  handleExportPDF(
                    {
                      ...solicitacao,
                      detalhes: {
                        ...solicitacao.detalhes, // Aqui o TS já sabe que não é undefined
                        passageiros: passageirosAPI,
                      },
                    },
                    stats,
                  );
                }}
                className={`w-full px-4 py-3 text-left flex items-center gap-3 hover:bg-slate-50`}
              >
                <LuFileText size={14} className="text-red-600" />
                <span className="text-[10px] font-black uppercase">
                  Espelho da viagem (PDF)
                </span>
              </button>
              {isEmitida && solicitacao && (
                <button
                  onClick={() =>
                    handleDownloadPdf(
                      solicitacao.placa,
                      solicitacao.numSolicitacao,
                    )
                  }
                  disabled={generateDocSolicitacaoId !== null}
                  className={`w-full px-4 py-3 text-left flex items-center gap-3 hover:bg-slate-50`}
                >
                  {generateDocSolicitacaoId !== null ? (
                    <LuLoaderCircle
                      size={14}
                      className="animate-spin text-green-600"
                    />
                  ) : (
                    <LuDownload size={14} className="text-green-600" />
                  )}
                  <span className="text-[10px] font-black uppercase">
                    Documento
                  </span>
                </button>
              )}
              {passageirosAPI.length > 0 && (
                <button
                  onClick={() => {
                    setMenuOpen(false); // Fecha o dropdown
                    setIsTransferModalOpen(true); // Abre o modal de transferência
                  }}
                  className="w-full px-4 py-3 text-left flex items-center gap-3 border-t border-slate-50 hover:bg-slate-50"
                >
                  <LuMoveHorizontal size={14} className="text-amber-500" />
                  <span className="text-[10px] font-black uppercase tracking-tight">
                    Enviar para outra viagem
                  </span>
                </button>
              )}
              {passageirosAPI.length > 0 &&
                solicitacao?.tipo === "1" &&
                solicitacao.situacao.toUpperCase() === "PENDENTE" && (
                  <button
                    onClick={() => {
                      if (!solicitacao)
                        return toast.error(
                          "Selecione uma solicitação primeiro",
                        );

                      setModalEmitirSoliConfirm({
                        isOpen: true,
                        title: "Emitir viagem", // Forçamos o valor aqui para satisfazer o TS
                        message:
                          "Esta ação é irreversível e, após confirmar, a solicitação não poderá ser mais alterada.",
                        isDanger: true,
                        lockText: "Emitir",
                        onConfirm: () => handleEmitirViagem(solicitacao),
                      });
                    }}
                    className="w-full px-4 py-3 text-left flex items-center gap-3 border-t border-slate-50 hover:bg-slate-50"
                  >
                    <LuStamp size={14} className="text-blue-500" />
                    <span className="text-[10px] font-black uppercase tracking-tight">
                      Emitir viagem (Normal)
                    </span>
                  </button>
                )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
