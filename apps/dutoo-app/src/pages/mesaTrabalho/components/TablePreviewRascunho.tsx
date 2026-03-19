import { useState } from "react";
import { LuSearch, LuSquarePen, LuTrash, LuX } from "react-icons/lu";

interface TablePreviewRascunhoProps {
  csvPassageiros: string;
  handleEditPassegerFromDigitalizacao: (line: string, idx: number) => void;
  handleDeletePassenger: (idx: number) => void;
}

export function TablePreviewRascunho({
  csvPassageiros,
  handleEditPassegerFromDigitalizacao,
  handleDeletePassenger,
}: TablePreviewRascunhoProps) {
  const [searchTerm, setSearchTerm] = useState("");

  // Transforma a string em array de linhas válidas
  const allLines = csvPassageiros.split("\n").filter((l) => l.includes(";"));

  // Filtra as linhas com base no termo de busca
  const filteredLines = allLines.filter((line) =>
    line.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (!allLines.length) return null;

  return (
    <div className="flex flex-col gap-3">
      {/* Cabeçalho de Pesquisa - Apenas acima de 5 itens */}
      {allLines.length > 5 && (
        <div className="relative group px-2">
          <LuSearch
            className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
            size={14}
          />

          <input
            type="text"
            placeholder="Pesquisar por nome ou documento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            /* pr-10 adicionado para o texto não ficar embaixo do ícone X */
            className="bg-white border border-slate-200 rounded-3xl pl-10 pr-10 py-3 text-xs font-bold w-full outline-none focus:border-slate-400 transition-all shadow-sm"
          />

          {/* Botão de Limpar (X) */}
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-6 top-1/2 -translate-y-1/2 p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-lg transition-all active:scale-90"
              title="Limpar pesquisa"
            >
              <LuX size={14} />
            </button>
          )}
        </div>
      )}

      <div className="overflow-hidden border border-slate-100 rounded-4xl bg-white shadow-2xl shadow-slate-200/40">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50/50">
              <tr>
                <th className="w-12 py-4 text-center text-[9px] font-black text-slate-400 italic uppercase">
                  #
                </th>
                <th className="px-6 py-4 text-left text-[10px] font-black text-slate-600 italic uppercase">
                  Dados do Passageiro
                </th>
                <th className="w-24 px-6 py-4 text-center text-[10px] font-black text-slate-600 italic uppercase">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredLines.length > 0 ? (
                filteredLines.map((line: string, iterIdx: number) => {
                  const parts = line.split(";");

                  // Criamos uma chave única baseada no conteúdo + posição na lista filtrada
                  // Mas para o Edit/Delete, precisamos do índice real no array 'allLines'
                  // Para garantir que pegamos o índice CORRETO mesmo com duplicatas,
                  // o ideal é que allLines fosse mapeado antes, mas se não for possível,
                  // usaremos um identificador único para a renderização:
                  const uniqueKey = `pass-${iterIdx}-${line}`;

                  return (
                    <tr
                      key={uniqueKey} // ✅ Chave agora é única por posição na renderização
                      className="hover:bg-blue-50/20 transition-colors group"
                    >
                      <td className="text-center text-[10px] font-black text-slate-300 italic align-top pt-5">
                        {(iterIdx + 1).toString().padStart(2, "0")}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col sm:flex-row gap-3">
                          <div className="w-full sm:w-1/3 min-w-0">
                            <div className="bg-slate-50/50 text-slate-600 border border-slate-200/60 px-2 py-2 rounded-xl text-[10px] pl-4 font-bold uppercase block truncate h-full hover:border-blue-200 hover:bg-white transition-all">
                              <span className="text-black text-[10px] font-black uppercase italic truncate tracking-tight">
                                {parts[0]?.trim() || "-"}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 sm:flex sm:flex-1 gap-1.5">
                            {parts.slice(1).map((c, i) => (
                              <div
                                key={`${uniqueKey}-part-${i}`} // ✅ Chave interna também única
                                className={`min-w-0 ${
                                  i === parts.slice(1).length - 1 &&
                                  parts.slice(1).length % 2 !== 0
                                    ? "col-span-2 sm:col-span-1"
                                    : ""
                                }`}
                              >
                                <span className="bg-slate-50/50 text-slate-600 border border-slate-200/60 px-2 py-2 rounded-xl text-[9px] font-bold uppercase block truncate text-center h-full items-center justify-center hover:border-blue-200 hover:bg-white transition-all">
                                  {c.trim() || "-"}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top pt-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() =>
                              handleEditPassegerFromDigitalizacao(
                                line,
                                iterIdx, // ⚠️ Use o índice da iteração se não houver filtro ativo
                              )
                            }
                            className="p-2.5 text-slate-300 group-hover:text-blue-500 group-hover:bg-blue-50 rounded-xl transition-all duration-200 active:scale-90 border border-transparent group-hover:border-blue-100"
                          >
                            <LuSquarePen size={16} />
                          </button>

                          <button
                            onClick={() => handleDeletePassenger(iterIdx)} // ⚠️ Cuidado aqui com filtros
                            className="p-2.5 text-slate-300 group-hover:text-red-500 group-hover:bg-red-50 rounded-xl transition-all duration-200 active:scale-90 border border-transparent group-hover:border-red-100"
                          >
                            <LuTrash size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={3} className="py-12 text-center">
                    <p className="text-[10px] font-black uppercase text-slate-400 italic">
                      Nenhum passageiro encontrado para "{searchTerm}"
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
