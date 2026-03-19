export function SkeletonConsultaDetalhe() {
  return (
    <div className="animate-pulse">
      {/* CABEÇALHO SKELETON (Dados da Viagem + Placa/Solicitação) */}
      <div className="flex flex-col md:flex-row md:items-start justify-between border-b pb-6 mb-6 gap-4">
        <div className="text-left flex-1">
          {/* Título "Dados da Viagem" */}
          <div className="h-5 w-40 bg-gray-200 rounded mb-4 italic"></div>

          {/* Label "Contratante" */}
          <div className="h-2 w-20 bg-gray-100 rounded mb-2"></div>
          {/* Valor do Contratante */}
          <div className="h-3 w-56 bg-gray-200 rounded mb-4"></div>

          {/* Botão Emitir Viagem Placeholder */}
          <div className="h-10 w-40 bg-gray-100 rounded-xl"></div>
        </div>

        <div className="flex flex-col gap-2 w-full md:w-auto">
          {/* CARDS SUPERIORES: PLACA E SOLICITAÇÃO */}
          <div className="flex gap-2 w-full sm:w-64">
            <div className="flex-1 bg-gray-50 px-4 py-3 rounded-2xl border border-transparent">
              <div className="h-2 w-8 bg-gray-200 rounded mx-auto mb-2"></div>
              <div className="h-4 w-16 bg-gray-300 rounded mx-auto"></div>
            </div>
            <div className="flex-1 bg-gray-50 px-4 py-3 rounded-2xl border border-transparent">
              <div className="h-2 w-14 bg-gray-200 rounded mx-auto mb-2"></div>
              <div className="h-4 w-20 bg-gray-300 rounded mx-auto"></div>
            </div>
          </div>

          {/* Seletor de Destino Placeholder */}
          <div className="h-16 w-full bg-gray-50/50 rounded-2xl border border-gray-100"></div>
        </div>
      </div>

      {/* GRID DE INFO CARDS SKELETON */}
      <div className="grid grid-cols-3 md:grid-cols-3 gap-2 mb-8">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="bg-gray-50 p-3 rounded-2xl border border-transparent flex flex-col items-center"
          >
            <div className="h-2 w-12 bg-gray-200 rounded mb-2"></div>
            <div className="h-3 w-20 bg-gray-300 rounded"></div>
          </div>
        ))}
      </div>
    </div>
  );
}
