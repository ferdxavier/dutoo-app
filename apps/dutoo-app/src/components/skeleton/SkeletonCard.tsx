export function SkeletonCard() {
  return (
    <div className="flex flex-col h-full px-5 pt-4 pb-4 bg-white border border-dashed border-blue-200 shadow-sm rounded-3xl animate-pulse">
      <div className="flex justify-between items-start mb-3">
        <div className="space-y-3 w-full">
          {/* Header Skeleton */}
          <div className="flex items-center gap-2">
            <div className="w-16 h-5 bg-gray-200 rounded-lg"></div>
            <div className="w-24 h-4 bg-gray-100 rounded-lg"></div>
          </div>

          {/* Info Skeleton */}
          <div className="space-y-2">
            <div className="w-32 h-2 bg-gray-100 rounded-full"></div>
            <div className="w-28 h-2 bg-gray-100 rounded-full"></div>
          </div>
        </div>
        {/* Badge Status Skeleton */}
        <div className="w-16 h-5 bg-gray-100 rounded-full"></div>
      </div>

      {/* Box Azul de Detalhes Skeleton */}
      <div className="bg-blue-50/50 rounded-2xl p-3 mb-4 border border-blue-50 flex flex-col gap-2">
        <div className="w-3/4 h-3 bg-blue-100/50 rounded-md"></div>
        <div className="w-1/2 h-3 bg-blue-100/50 rounded-md"></div>
      </div>

      {/* Botões do Rodapé Skeleton */}
      <div className="flex gap-2 pt-3 border-t border-gray-100 mt-auto">
        <div className="flex-1 h-10 bg-gray-50 rounded-2xl"></div>
        <div className="flex-1 h-10 bg-gray-50 rounded-2xl"></div>
      </div>
    </div>
  );
}
