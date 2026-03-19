import {
  generateContractPDF,
  type SolicitacaoResponse,
  type UserResponseToFrontend,
} from "@dutoo/core";
import { useMemo, useState } from "react";
import { LuFile, LuMenu } from "react-icons/lu";
import { useAuth } from "../../../contexts/AuthContext";
import { ContractOverlayModal } from "./ContractOverlayModal";

interface HamburguerOptionMenuProps {
  filteredCards: SolicitacaoResponse[];
  selectedItems: string[];
}

export function HamburguerOptionMenu({
  filteredCards,
  selectedItems,
}: HamburguerOptionMenuProps) {
  const { user } = useAuth();
  const [showMenu, setShowMenu] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [contractData, setContractData] = useState({
    cnpjContratante: "",
    cnpjContratada: "",
    documentoType: "",
    motivoViagem: "TRABALHADORES",
    valorTotal: "0" as string | number,
    enderecoOpcional: "",
  });

  const canGenerateContract = useMemo(() => {
    if (selectedItems.length === 0) return false;
    const selectedData = filteredCards.filter((card) =>
      selectedItems.includes(card.numSolicitacao),
    );
    const allType5 = selectedData.every((item) => item.tipo === "5");
    if (!allType5) return false;
    const firstDoc = selectedData[0]?.detalhes?.contratante?.documento;
    return selectedData.every(
      (item) => item.detalhes?.contratante?.documento === firstDoc,
    );
  }, [selectedItems, filteredCards]);

  const handleOpenAdjustment = () => {
    const selectedData = filteredCards.filter((card) =>
      selectedItems.includes(card.numSolicitacao),
    );

    const totalCalculado = selectedData.reduce((acc, item) => {
      const valorNum = parseFloat(
        (item.detalhes?.fiscal?.valorNf || "0")
          .replace(/\./g, "")
          .replace(",", "."),
      );
      return acc + (isNaN(valorNum) ? 0 : valorNum);
    }, 0);

    const documentoViagem = (
      selectedData[0]?.detalhes?.contratante?.documento || ""
    ).replace(/\D/g, "");

    const documentoType = selectedData[0]?.detalhes?.contratante?.tipoDoc || "";

    setContractData({
      cnpjContratante: documentoViagem,
      documentoType: documentoType,
      cnpjContratada: (user?.cnpj || "").replace(/\D/g, ""),
      motivoViagem: "TRABALHADORES",
      valorTotal: totalCalculado.toString().replace(".", ","),
      enderecoOpcional: "",
    });

    setShowModal(true);
    setShowMenu(false);
  };

  const handleFinishAndGenerate = async () => {
    // 1. Verificação de segurança (Impede o erro de 'null')
    if (!user) {
      console.error("Usuário não autenticado");
      return;
    }

    // 2. Chama o gerador passando o 'user' que agora o TS sabe que existe
    await generateContractPDF({
      user: user as UserResponseToFrontend, // O 'as any' resolve o conflito entre UserRecord e a interface do PDF
      selectedItems,
      filteredCards,
      contractData,
    });

    setShowModal(false);
  };

  return (
    <>
      {showModal && (
        <ContractOverlayModal
          showModal={showModal}
          setShowModal={setShowModal}
          contractData={contractData}
          setContractData={setContractData}
          handleGenerateContract={handleFinishAndGenerate}
        />
      )}

      <div
        className="relative py-2"
        onMouseEnter={() => setShowMenu(true)}
        onMouseLeave={() => setShowMenu(false)}
      >
        <button
          className={`p-4 rounded-3xl border border-gray-200 shadow-md transition-all duration-300 ${showMenu && selectedItems.length > 0 ? "bg-slate-900 text-white" : "bg-white text-slate-400"}`}
        >
          <LuMenu size={20} />
        </button>

        {showMenu && selectedItems.length > 0 && (
          <div className="absolute right-0 top-14 w-56 pt-2 z-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-white border border-slate-100 shadow-2xl rounded-2xl p-2">
              <button
                disabled={!canGenerateContract}
                onClick={handleOpenAdjustment}
                className={`flex w-full items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${canGenerateContract ? "text-blue-600 hover:bg-blue-50 cursor-pointer" : "text-slate-300 cursor-not-allowed"}`}
              >
                <LuFile size={18} />
                <span className="text-[11px] font-black uppercase">
                  Gerar Contrato PDF
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
