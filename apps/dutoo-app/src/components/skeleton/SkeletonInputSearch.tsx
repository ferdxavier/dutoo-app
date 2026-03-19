export function SkeletonInputSearch() {
  return (
    <div className="mb-4 relative animate-pulse">
      <div className="w-full h-14.5 bg-gray-100 rounded-3xl border border-gray-50 shadow-sm flex items-center px-5">
        {/* Círculo simulando o ícone de lupa */}
        <div className="w-5 h-5 bg-gray-200 rounded-full"></div>
        {/* Linha simulando o texto do placeholder */}
        <div className="ml-4 w-48 h-3 bg-gray-200 rounded-full"></div>
      </div>
    </div>
  );
}
