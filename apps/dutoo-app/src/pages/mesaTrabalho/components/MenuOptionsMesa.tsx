import { LuCopy, LuFileDown, LuFileUp, LuSettings2 } from "react-icons/lu";
import { MicrosoftCopilot } from "../../../components/iconsAI/Copilot";
import { GoogleGemini } from "../../../components/iconsAI/Gemini";
import { GPTAI } from "../../../components/iconsAI/GPT";
import { MetaAI } from "../../../components/iconsAI/Meta";

interface MenuOptionsMesaProps {
  csvPassageiros: string;
  showOptions: boolean;
  isDigitalizando: boolean;
  setShowOptions: (value: boolean) => void;
  handleCsvImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleDownloadCSVEspelho: (value: string) => void;
  handleDownloadCSVATF: () => void;
  handleCopyPrompt: () => void;
}

export function MenuOptionsMesa({
  csvPassageiros,
  showOptions,
  isDigitalizando,
  setShowOptions,
  handleCsvImport,
  handleDownloadCSVATF,
  handleDownloadCSVEspelho,
  handleCopyPrompt,
}: MenuOptionsMesaProps) {
  return (
    <>
      <div className="relative">
        <button
          onClick={() => setShowOptions(!showOptions)}
          className="px-4 py-3 bg-slate-900 text-white rounded-3xl font-black uppercase text-[10px] mb-1.5 flex items-center gap-2 italic hover:bg-slate-800 transition-all shadow-sm outline-none active:scale-95"
        >
          <LuSettings2 size={13} /> Opções
        </button>

        {/* Dropdown Menu */}
        {showOptions && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setShowOptions(false)}
            />
            <div className="absolute right-0 -mt-1.5 w-56 bg-white border border-slate-100 rounded-2xl shadow-2xl z-50 overflow-hidden border-t-4 border-t-blue-500 origin-top-right animate-in fade-in zoom-in-95 duration-200">
              <div className="py-1">
                <label className="flex items-center gap-3 px-4 py-3 text-[10px] font-black uppercase text-slate-600 hover:bg-slate-50 cursor-pointer transition-colors">
                  <LuFileUp size={16} className="text-blue-500" /> Importar CSV
                  <input
                    type="file"
                    accept=".csv"
                    className="hidden"
                    disabled={isDigitalizando}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      handleCsvImport(e)
                    }
                  />
                </label>
                {csvPassageiros.length > 0 && (
                  <>
                    <button
                      onClick={() => handleDownloadCSVEspelho(csvPassageiros)}
                      className="w-full flex items-center gap-3 px-4 py-3 text-[10px] font-black uppercase text-green-600 hover:bg-green-50 transition-colors"
                    >
                      <LuFileDown size={16} /> Exportar cópia
                    </button>
                    <button
                      onClick={handleDownloadCSVATF}
                      className="w-full flex items-center gap-3 px-4 py-3 text-[10px] font-black uppercase text-blue-600 hover:bg-blue-50 transition-colors"
                    >
                      <LuFileDown size={16} /> Exportar ATF (MG)
                    </button>
                  </>
                )}
              </div>

              <div className="border-t border-slate-50 bg-slate-50/50 px-3 py-2">
                <button
                  onClick={handleCopyPrompt}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-[10px] font-black uppercase text-purple-700 hover:bg-purple-50 transition-colors"
                >
                  <LuCopy size={14} /> Copiar Prompt IA
                </button>

                <div className="grid grid-cols-4 gap-1">
                  <a
                    href="https://gemini.google.com"
                    target="_blank"
                    rel="noreferrer"
                    className="flex justify-center p-2 text-blue-600 hover:bg-white rounded-lg transition-colors"
                  >
                    <GoogleGemini size={18} />
                  </a>
                  <a
                    href="https://chatgpt.com"
                    target="_blank"
                    rel="noreferrer"
                    className="flex justify-center p-2 text-emerald-600 hover:bg-white rounded-lg transition-colors"
                  >
                    <GPTAI size={18} />
                  </a>
                  <a
                    href="https://copilot.microsoft.com"
                    target="_blank"
                    rel="noreferrer"
                    className="flex justify-center p-2 text-blue-400 hover:bg-white rounded-lg transition-colors"
                  >
                    <MicrosoftCopilot size={18} />
                  </a>
                  <a
                    href="https://www.meta.ai"
                    target="_blank"
                    rel="noreferrer"
                    className="flex justify-center p-2 text-blue-700 hover:bg-white rounded-lg transition-colors"
                  >
                    <MetaAI size={18} />
                  </a>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
