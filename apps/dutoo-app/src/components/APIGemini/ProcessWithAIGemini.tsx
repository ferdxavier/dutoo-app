import { LuFileUp } from "react-icons/lu";
import { GoogleGemini } from "../iconsAI/Gemini";

interface ProcessWithAIGeminiProps {
  arquivosSelecionados: File[];
  isDigitalizando: boolean;
  csvPassageiros: string;
  textoParaProcessar: string;
  setArquivosSelecionados: (value: File[]) => void;
  handleExtrairPassageiros: (
    textoParaProcessar: string,
    arquivosSelecionados: File[],
  ) => void;
}

export function ProcessWithAIGemini({
  arquivosSelecionados,
  isDigitalizando,
  csvPassageiros,
  textoParaProcessar,
  setArquivosSelecionados,
  handleExtrairPassageiros,
}: ProcessWithAIGeminiProps) {
  return (
    <>
      <label
        className={`flex items-center gap-2 bg-white  px-4 py-2.5 rounded-xl ${arquivosSelecionados.length >= 5 ? "text-gray-300" : " text-[#1a73e8] border border-[#d2e3fc] hover:bg-[#f8faff] hover:border-[#1a73e8]  active:scale-95"} transition-all disabled:bg-gray-50 disabled:text-gray-400 disabled:border-gray-200 shadow-sm`}
      >
        <LuFileUp size={16} />
        <span className="text-[10px] font-bold uppercase">
          Anexar{" "}
          {arquivosSelecionados.length > 0
            ? `(${arquivosSelecionados.length})`
            : ""}
        </span>
        <input
          type="file"
          multiple
          className="hidden"
          /* Adicionado extensões explícitas (.ods, .xlsx) junto aos mimes para forçar o reconhecimento */
          accept="image/*,application/pdf,.ods,application/vnd.oasis.opendocument.spreadsheet,.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,.xls,application/vnd.ms-excel,.csv,text/csv,text/plain"
          disabled={isDigitalizando}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            const novosFiles = Array.from(e.target.files || []);
            if (arquivosSelecionados.length + novosFiles.length > 5) {
              alert("Limite de 5 arquivos atingido.");
              return;
            }
            setArquivosSelecionados([...arquivosSelecionados, ...novosFiles]);
          }}
        />
      </label>
      <button
        type="button"
        onClick={() =>
          handleExtrairPassageiros(textoParaProcessar, arquivosSelecionados)
        }
        disabled={
          isDigitalizando ||
          (!csvPassageiros.trim() && arquivosSelecionados.length === 0)
        }
        /* O 'group' aqui deve ser a única fonte do hover */
        className="group relative flex items-center gap-2 bg-white text-[#1a73e8] border border-[#d2e3fc] px-4 py-2 rounded-xl hover:bg-[#f8faff] hover:border-[#1a73e8] transition-all disabled:bg-gray-50 disabled:text-gray-400 disabled:border-gray-200 shadow-sm active:scale-95 overflow-hidden"
      >
        {/* Div de tamanho fixo para o ícone, sem expandir */}
        <div className="w-5 h-5 flex items-center justify-center pointer-events-none group-hover:rotate-180 group-hover:transition-transform group-hover:duration-700 group-hover:ease-out">
          <GoogleGemini color="#1a73e8" size={18} />
        </div>

        <span
          className={`text-[10px] font-black uppercase min-w-28 tracking-wider pointer-events-none`}
        >
          Processar com IA
        </span>
      </button>
    </>
  );
}
