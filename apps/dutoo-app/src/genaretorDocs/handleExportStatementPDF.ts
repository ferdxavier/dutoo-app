import toast from "react-hot-toast";

export const handleExportStatementPDF = async (
  logs: any[],
  user: any,
  filtros: { tipo?: string; from?: string; to?: string },
) => {
  if (!logs || logs.length === 0) {
    toast.error("Nenhum dado para exportar!");
    return;
  }

  const jsPDF = (await import("jspdf")).default;
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF();
  const now = new Date().toLocaleString("pt-BR");

  // --- LOGICA DE AUDITORIA ---
  const logsOrdenados = [...logs].sort(
    (a, b) => new Date(b.created).getTime() - new Date(a.created).getTime(),
  );

  const logMaisRecente = logsOrdenados[0];
  const logMaisAntigo = logsOrdenados[logsOrdenados.length - 1];

  const saldoInicialReal =
    logMaisAntigo.tipo === "entrada"
      ? logMaisAntigo.saldoResultante - logMaisAntigo.quantidadeCreditos
      : logMaisAntigo.saldoResultante +
        Math.abs(logMaisAntigo.quantidadeCreditos);

  const saldoFinalReal = logMaisRecente.saldoResultante;

  const totalEntradasGlobal = logs.reduce(
    (acc, curr) =>
      curr.tipo === "entrada" ? acc + curr.quantidadeCreditos : acc,
    0,
  );

  const totalSaidasGlobal = logs.reduce(
    (acc, curr) =>
      curr.tipo === "saida" ? acc + Math.abs(curr.quantidadeCreditos) : acc,
    0,
  );

  // --- CABEÇALHO ---
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("EXTRATO DE MOVIMENTAÇÃO DE CRÉDITOS", 14, 15);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  // Exibindo a RAZÃO SOCIAL vinda do contexto de Auth
  doc.text(`Razão Social: ${user?.razao || "Não Informada"}`, 14, 22);
  doc.text(`CNPJ: ${user?.cnpj || "N/A"}`, 14, 27);
  doc.text(`Emissão: ${now}`, 150, 22);
  doc.line(14, 30, 196, 30);

  // --- PARÂMETROS ---
  doc.setFont("helvetica", "bold");
  doc.text("RESUMO DO PERÍODO", 14, 37);

  const dataInicioStr = filtros.from
    ? filtros.from.split("-").reverse().join("/")
    : "...";
  const dataFimStr = filtros.to
    ? filtros.to.split("-").reverse().join("/")
    : "...";

  doc.setFont("helvetica", "normal");
  doc.text(`Período: ${dataInicioStr} até ${dataFimStr}`, 14, 43);
  doc.text(`Filtro: ${filtros.tipo?.toUpperCase() || "TODOS"}`, 150, 43);

  // QUADRO DE SALDOS
  doc.setFillColor(248, 250, 252);
  doc.rect(14, 46, 182, 12, "F");
  doc.setFont("helvetica", "bold");
  doc.text(`SALDO ANTERIOR: ${saldoInicialReal} CRED`, 18, 53);
  doc.text(`SALDO ATUAL: ${saldoFinalReal} CRED`, 120, 53);

  // --- TABELA DE ITENS ---
  const logsExibicao =
    filtros.tipo && filtros.tipo !== "todos"
      ? logsOrdenados.filter((l) => l.tipo === filtros.tipo)
      : logsOrdenados;

  const tableData = logsExibicao.map((log) => {
    // Formatação da data para o PDF
    const dataObj = new Date(log.created);
    const dataFormatada =
      dataObj.toLocaleDateString("pt-BR") +
      " " +
      dataObj.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      });

    return [
      dataFormatada,
      log.descricao.toUpperCase(),
      log.tipo === "entrada"
        ? `+${log.quantidadeCreditos}`
        : `-${Math.abs(log.quantidadeCreditos)}`,
      log.valorFinanceiro > 0 ? `R$ ${log.valorFinanceiro.toFixed(2)}` : "---",
      log.saldoResultante,
    ];
  });

  autoTable(doc, {
    startY: 62,
    head: [["DATA/HORA", "DESCRIÇÃO", "CRED", "VALOR R$", "SALDO"]],
    body: tableData,
    headStyles: { fillColor: [30, 41, 59], textColor: 255, fontStyle: "bold" },
    styles: { fontSize: 7, cellPadding: 2 },
    columnStyles: {
      2: { halign: "center", fontStyle: "bold" },
      3: { halign: "center" },
      4: { halign: "center", fontStyle: "bold" },
    },
    alternateRowStyles: { fillColor: [250, 250, 250] },
  });

  // --- RODAPÉ DE CONCILIAÇÃO ---
  const finalY = (doc as any).lastAutoTable.finalY + 10;

  if (finalY > 250) doc.addPage(); // Evita quebra feia no fim da página

  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("CONCILIAÇÃO FINAL", 14, finalY);

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  const spacing = 6;
  doc.text(`(+) Entradas no período:`, 14, finalY + spacing);
  doc.text(`${totalEntradasGlobal} CRED`, 80, finalY + spacing);

  doc.text(`(-) Saídas no período:`, 14, finalY + spacing * 2);
  doc.text(`-${totalSaidasGlobal} CRED`, 80, finalY + spacing * 2);

  doc.line(14, finalY + spacing * 2.5, 100, finalY + spacing * 2.5);

  doc.setFont("helvetica", "bold");
  doc.text(`(=) Saldo Final:`, 14, finalY + spacing * 3.5);
  doc.text(`${saldoFinalReal} CRED`, 80, finalY + spacing * 3.5);

  doc.save(`EXTRATO_${user?.razao?.replace(/\s/g, "_") || "CLIENTE"}.pdf`);
  toast.success("PDF gerado com sucesso!");
};
