export const formatarDataDDMMAAHHMMBR = (isoString: string) => {
  if (!isoString) return "--/--/--";
  return new Date(isoString).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};
export const formatarDataDDMMAAHHMMBRBR = (isoString: string) => {
  if (!isoString) return "--/--/--";

  const data = new Date(isoString);
  // Adiciona 3 horas ao objeto Date
  data.setHours(data.getHours() + 3);

  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};
