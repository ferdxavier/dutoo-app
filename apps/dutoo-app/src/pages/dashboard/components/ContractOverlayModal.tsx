import { LuCheck, LuFile, LuX } from "react-icons/lu";

interface ContractOverlayModalProps {
  showModal: boolean;
  setShowModal: (value: boolean) => void;
  contractData: {
    cnpjContratante: string;
    cnpjContratada: string;
    motivoViagem: string;
    valorTotal: string | number;
    enderecoOpcional: string;
    documentoType?: string; // "1" para CNPJ, "2" para CPF
  };
  setContractData: (data: any) => void;
  handleGenerateContract: () => Promise<void>;
}

export function ContractOverlayModal({
  showModal,
  setShowModal,
  contractData,
  setContractData,
  handleGenerateContract,
}: ContractOverlayModalProps) {
  if (!showModal) return null;

  return (
    <div className="fixed inset-0 z-1000 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="flex items-center justify-between px-6 py-5 bg-slate-50 border-b border-slate-100">
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-tighter flex items-center gap-2">
            <LuFile className="text-blue-600" /> Detalhes do Contrato
          </h3>
          <button
            onClick={() => setShowModal(false)}
            className="text-slate-400 hover:text-red-500 transition-colors"
          >
            <LuX size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">
              CNPJ/CPF Contratante
            </label>
            <input
              type="text"
              inputMode="numeric"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold text-slate-700 outline-none focus:border-blue-500 transition-all"
              value={contractData.cnpjContratante}
              maxLength={14}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "");
                setContractData({
                  ...contractData,
                  cnpjContratante: val,
                  // Se digitar 11, vira tipo "2" (CPF) e abre o endereço
                  documentoType: val.length === 11 ? "2" : "1",
                });
              }}
            />
          </div>

          {/* Lógica dinâmica: Se for CPF (documentoType === "2"), pede endereço. */}
          {contractData.documentoType === "2" && (
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">
                Endereço completo (Opcional)
              </label>
              <input
                type="text"
                maxLength={60}
                placeholder="Rua, Número, Bairro, Cidade/UF"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold text-slate-700 outline-none focus:border-blue-500 transition-all"
                value={contractData.enderecoOpcional}
                onChange={(e) =>
                  setContractData({
                    ...contractData,
                    enderecoOpcional: e.target.value,
                  })
                }
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">
              CNPJ Contratada
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={14}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold text-slate-700 outline-none focus:border-blue-500 transition-all"
              value={contractData.cnpjContratada}
              onChange={(e) =>
                setContractData({
                  ...contractData,
                  cnpjContratada: e.target.value.replace(/\D/g, ""),
                })
              }
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">
              Tipo de Viagem
            </label>
            <select
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
              value={contractData.motivoViagem}
              onChange={(e) =>
                setContractData({
                  ...contractData,
                  motivoViagem: e.target.value,
                })
              }
            >
              <option value="NEGÓCIOS">NEGÓCIOS</option>
              <option value="TURISMO">TURISMO</option>
              <option value="TRABALHADORES">TRABALHADORES</option>
              <option value="IGREJA">IGREJA</option>
              <option value="OUTROS">OUTROS</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">
              Valor Total
            </label>
            <input
              type="text"
              inputMode="decimal"
              maxLength={20}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold text-slate-700 outline-none focus:border-blue-500 transition-all"
              value={contractData.valorTotal}
              onChange={(e) =>
                setContractData({
                  ...contractData,
                  valorTotal: e.target.value.replace(/[^0-9.,]/g, ""),
                })
              }
              onBlur={() =>
                setContractData({
                  ...contractData,
                  valorTotal: contractData.valorTotal
                    .toString()
                    .replace(",", "."),
                })
              }
            />
          </div>
        </div>

        <div className="px-6 py-5 bg-slate-50 border-t border-slate-100 flex gap-3">
          <button
            onClick={() => setShowModal(false)}
            className="flex-1 px-4 py-3 rounded-xl text-[10px] font-black uppercase text-slate-400 hover:bg-slate-200 transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={handleGenerateContract}
            className="flex-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-xl text-[10px] font-black uppercase flex items-center justify-center gap-2 shadow-lg shadow-blue-200 transition-all"
          >
            <LuCheck size={16} /> Gerar PDF
          </button>
        </div>
      </div>
    </div>
  );
}
