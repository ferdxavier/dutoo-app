import { LuUsers, LuX } from "react-icons/lu";

interface LoadPassengerModalProps {
  setIsModalOpen: (value: boolean) => void;
  inputIA: string;
  setInputIA: (value: string) => void;
  atualizarPassageirosIA: () => void;
}

export function LoadPassengerModal({
  setIsModalOpen,
  inputIA,
  setInputIA,
  atualizarPassageirosIA,
}: LoadPassengerModalProps) {
  return (
    <div className="fixed inset-0 z-148 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-3xl p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-black uppercase flex items-center gap-2">
            <LuUsers className="text-purple-400" /> Sincronizar Passageiros
          </h2>
          <button
            onClick={() => setIsModalOpen(false)}
            className="text-slate-400 hover:text-white"
          >
            <LuX />
          </button>
        </div>
        <textarea
          className="w-full h-48 bg-slate-800 rounded-2xl p-4 text-sm font-mono outline-none border border-slate-700 mb-4"
          placeholder="Cole o resultado da IA (Cidade;UF;Qtd)..."
          value={inputIA}
          onChange={(e) => setInputIA(e.target.value)}
        />
        <button
          onClick={atualizarPassageirosIA}
          className="w-full bg-purple-600 hover:bg-purple-500 py-4 rounded-2xl font-black uppercase transition-transform active:scale-95"
        >
          Sincronizar no Mapa
        </button>
      </div>
    </div>
  );
}
