import {
  getSiglaByCodigo,
  type Passenger,
  type SolicitacaoResponse,
} from "@dutoo/core";
import toast from "react-hot-toast";
import type { PassageiroStats } from "../utis/calculator/calculatorPassageiros";

export const handleExportPDF = async (
  solicitacao: SolicitacaoResponse | null,
  stats: PassageiroStats,
) => {
  if (!solicitacao) {
    toast.error("Nenhuma solicitação informada!");
    return;
  }

  // Importações dinâmicas
  const jsPDF = (await import("jspdf")).default;
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF();
  const now = new Date().toLocaleString("pt-BR");

  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("ESPELHO DE MANIFESTO ANTT", 14, 15);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Solicitação: ${solicitacao.numSolicitacao}`, 14, 22);
  doc.text(`Emissão: ${now}`, 150, 22);
  doc.line(14, 25, 196, 25);

  doc.setFont("helvetica", "bold");
  doc.text("DADOS DA VIAGEM E ITINERÁRIO", 14, 32);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(`Placa: ${solicitacao.placa}`, 14, 38);
  doc.text(`Situação: ${solicitacao.situacao}`, 150, 38);

  // CORREÇÃO: Acesso seguro aos campos de viagem com fallback
  const origemRaw = solicitacao?.detalhes?.viagem?.municipioOrigem || "";
  const destinoRaw = solicitacao?.detalhes?.viagem?.municipioDestino || "";

  const origem = origemRaw.includes("-")
    ? origemRaw.split("-")[1]
    : origemRaw || "N/A";
  const destino = destinoRaw.includes("-")
    ? destinoRaw.split("-")[1]
    : destinoRaw || "N/A";

  const ufOrigem =
    getSiglaByCodigo(solicitacao?.detalhes?.viagem?.ufOrigemCod) || "N/A";
  const uDestino =
    getSiglaByCodigo(solicitacao?.detalhes?.viagem?.ufDestinoCod) || "N/A";

  doc.text(
    `Trajeto: ${origem}-${ufOrigem}  >>>  ${destino}-${uDestino}`,
    14,
    43,
  );
  doc.text(
    `Data/Hora Saída: ${solicitacao?.detalhes?.viagem?.dtInicio || "N/A"} - ${solicitacao?.detalhes?.viagem?.hrInicio || "N/A"}`,
    14,
    48,
  );
  doc.line(14, 52, 196, 52);

  doc.setFont("helvetica", "bold");
  doc.text("EQUIPE E CONTRATANTE", 14, 58);
  doc.setFont("helvetica", "normal");
  doc.text(
    `Contratante: ${solicitacao.detalhes?.contratante?.nome || "N/A"}`,
    14,
    64,
  );
  doc.text(
    `CPF/CNPJ: ${solicitacao.detalhes?.contratante?.documento || "N/A"}`,
    14,
    69,
  );

  const nomesMotoristas =
    solicitacao.detalhes?.motoristas?.map((m) => m.nome).join(" \n\t") ||
    "Não informado";
  doc.text(`Motorista(s): \n\t${nomesMotoristas}`, 14, 74);

  // CORREÇÃO: Garantir que passageiros seja um array para o map
  const tableData = (solicitacao.detalhes?.passageiros || []).map(
    (p, index) => [
      index + 1,
      (p.nome || "DESCONHECIDO").toUpperCase(),
      `${p.numeroDoc || "S/N"} (${p.orgao || p.tipoDoc || "DOC"})`,
      p.criancaColo === "SIM" ? "SIM" : "NÃO",
    ],
  );

  autoTable(doc, {
    startY: 82 + 2 * (solicitacao.detalhes?.motoristas?.length || 2),
    head: [["#", "NOME COMPLETO", "DOCUMENTO", "COLO"]],
    body: tableData,
    headStyles: {
      fillColor: [40, 44, 52],
      textColor: 255,
      fontStyle: "bold",
      halign: "center",
    },
    styles: { fontSize: 8, cellPadding: 2, valign: "middle" },
    columnStyles: {
      0: { halign: "center", cellWidth: 10 },
      2: { cellWidth: 45 },
      3: { halign: "center", cellWidth: 20 },
    },
    margin: { top: 30 },
    didDrawPage: () => {
      doc.setFontSize(7).text(`Página ${doc.getNumberOfPages()}`, 180, 285);
    },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 15;
  const pageHeight = doc.internal.pageSize.height;

  let currentY: number;

  if (finalY > pageHeight - 30) {
    doc.addPage();
    currentY = 20;
  } else {
    currentY = finalY;
  }

  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text(`RESUMO DO MANIFESTO`, 14, currentY);
  doc.setFont("helvetica", "normal");
  doc.text(`Total de Passageiros: ${stats.total}`, 14, currentY + 7);
  doc.text(`Crianças de Colo: ${stats.criancas}`, 14, currentY + 12);

  doc.line(110, currentY + 20, 190, currentY + 20);
  doc.setFontSize(8);
  doc.text("ASSINATURA DO RESPONSÁVEL / MOTORISTA", 120, currentY + 25);

  doc.save(`MANIFESTO_${solicitacao.placa}_${solicitacao.numSolicitacao}.pdf`);
  toast.success("PDF gerado com sucesso!");
};

/**
 * MOTOR DE DOWNLOAD (Base)
 */
export const handleExportCSVFromText = (
  textoEntrada: string,
  nomeArquivo?: string,
) => {
  if (!textoEntrada.trim()) return;
  const conteudoCompleto = textoEntrada.trim();
  const blob = new Blob(["\ufeff" + conteudoCompleto], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const dataPadrao = new Date().toISOString().split("T")[0];
  const nomeFinal = nomeArquivo || `passageiros_transferidos_${dataPadrao}.csv`;
  link.setAttribute("href", url);
  link.setAttribute("download", nomeFinal);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * EXPORTAÇÃO DE OBJETOS
 */
export const handleExportCSVFromModel = (
  passageiros: Passenger[],
  nomeArquivo?: string,
) => {
  const csvRows = passageiros
    .map((psg: Passenger) => {
      const clean = (val: any) =>
        String(val || "")
          .replace(/["']/g, "")
          .trim();

      return [
        clean(psg.nome),
        clean(psg.numeroDoc),
        clean(psg.tipoDoc),
        clean(psg.orgao),
        clean(psg.situacao?.replace(" (C)", "")),
        clean(psg.criancaColo),
        clean(psg.telefone),
      ].join(";");
    })
    .join("\n");

  const nomeFinal = nomeArquivo || `passageiros_${new Date().getTime()}.csv`;
  handleExportCSVFromText(csvRows, nomeFinal);
};

export const triggerDownload = (
  blob: Blob,
  placa: string,
  numSolicitacao: string,
) => {
  const url = window.URL.createObjectURL(
    new Blob([blob], { type: "application/pdf" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `ANTT_${placa}_${numSolicitacao}.pdf`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};
