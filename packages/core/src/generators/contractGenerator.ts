import { getSiglaByCodigo } from "../constants/estados";
import type { SolicitacaoResponse } from "../entities/antt/solicitacao";
import type { BrasilAPI_CNPJResponse } from "../entities/empresa";
import type { UserResponseToFrontend } from "../entities/user.entity";

const valorPorExtenso = (valor: number) => {
  const unidades = [
    "",
    "um",
    "dois",
    "três",
    "quatro",
    "cinco",
    "seis",
    "sete",
    "oito",
    "nove",
  ];
  const dezena_10 = [
    "dez",
    "onze",
    "doze",
    "treze",
    "quatorze",
    "quinze",
    "dezesseis",
    "dezessete",
    "dezoito",
    "dezenove",
  ];
  const dezenas = [
    "",
    "",
    "vinte",
    "trinta",
    "quarenta",
    "cinquenta",
    "sessenta",
    "setenta",
    "oitenta",
    "noventa",
  ];
  const centenas = [
    "",
    "cento",
    "duzentos",
    "trezentos",
    "quatrocentos",
    "quinhentos",
    "seiscentos",
    "setecentos",
    "oitocentos",
    "novecentos",
  ];

  const escrever = (n: number): string => {
    if (n === 0) return "";
    if (n < 10) return unidades[n];
    if (n < 20) return dezena_10[n - 10];
    if (n < 100) {
      const d = Math.floor(n / 10);
      const u = n % 10;
      return dezenas[d] + (u > 0 ? " e " + escrever(u) : "");
    }
    if (n === 100) return "cem";
    if (n < 1000) {
      const c = Math.floor(n / 100);
      const r = n % 100;
      return centenas[c] + (r > 0 ? " e " + escrever(r) : "");
    }
    if (n < 1000000) {
      const mil = Math.floor(n / 1000);
      const r = n % 1000;
      const tMil = mil === 1 ? "mil" : escrever(mil) + " mil";
      return (
        tMil +
        (r > 0 ? (r < 100 || r % 100 === 0 ? " e " : " ") + escrever(r) : "")
      );
    }
    return n.toString();
  };

  const partes = valor.toFixed(2).split(".");
  const inteiro = parseInt(partes[0]);
  const centavos = parseInt(partes[1]);
  let resultado = escrever(inteiro);
  resultado += inteiro === 1 ? " real" : " reais";
  if (centavos > 0) {
    resultado += " e " + escrever(centavos);
    resultado += centavos === 1 ? " centavo" : " centavos";
  }
  return resultado.replace(/  +/g, " ").trim();
};

export interface ContractData {
  cnpjContratante: string;
  cnpjContratada: string;
  motivoViagem: string;
  valorTotal: string | number;
  enderecoOpcional: string;
}

// Tipagem para os dados necessários
interface GeneratorOptions {
  user: UserResponseToFrontend;
  selectedItems: string[];
  filteredCards: SolicitacaoResponse[] | [];
  contractData: ContractData;
}

export const generateContractPDF = async ({
  user,
  selectedItems,
  filteredCards,
  contractData,
}: GeneratorOptions) => {
  if (!user || selectedItems.length === 0) return;

  const docContratante = contractData.cnpjContratante.replace(/\D/g, "");
  const docContratada = contractData.cnpjContratada.replace(/\D/g, "");

  const [jsPDF] = await Promise.all([
    import("jspdf").then((m) => m.default),
    import("jspdf-autotable").then((m) => m.default),
  ]);

  const selectedData = filteredCards.filter((card) =>
    selectedItems.includes(card.numSolicitacao),
  );

  const fetchEmpresa = async (
    cnpj: string,
  ): Promise<BrasilAPI_CNPJResponse | null> => {
    if (cnpj.length !== 14) return null;
    try {
      const res = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${cnpj}`);
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  };

  const [dataContratante, dataContratada] = await Promise.all([
    fetchEmpresa(docContratante),
    fetchEmpresa(docContratada),
  ]);

  const doc = new jsPDF() as any;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;

  // --- CONFIGURAÇÃO DE MARGEM INFERIOR ---
  const marginBottomLimit = pageHeight - 30; // O texto quebra antes de chegar a 30 unidades do fim

  const formatDoc = (val: string) => {
    const v = val.replace(/\D/g, "");
    if (v.length === 11)
      return v.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
    return v.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
  };

  const formatFullAddress = (api: BrasilAPI_CNPJResponse | null) => {
    if (!api) return "";
    const cep = api.cep
      ? api.cep.replace(/\D/g, "").replace(/^(\d{5})(\d{3})$/, "$1-$2")
      : "";
    return `${api.descricao_tipo_de_logradouro} ${api.logradouro}, Nº ${api.numero}${api.complemento ? ", " + api.complemento : ""}, ${api.bairro}, ${api.municipio}/${api.uf}, CEP ${cep}`;
  };

  const getSocioAdmin = (
    api: BrasilAPI_CNPJResponse | null,
    fallback: string,
  ) => {
    if (!api) return fallback;
    const admin = api.qsa?.find((s) =>
      s.qualificacao_socio.toUpperCase().includes("ADMINISTRADOR"),
    );
    return admin ? admin.nome_socio : api.qsa?.[0]?.nome_socio || fallback;
  };

  // Título
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  const motivo = contractData.motivoViagem;
  const tituloPrincipal = `CONTRATO PARTICULAR DE PRESTAÇÃO DE SERVIÇOS DE TRANSPORTE - ${motivo}`;
  const tituloSplit = doc.splitTextToSize(tituloPrincipal, contentWidth);
  doc.text(tituloSplit, pageWidth / 2, 20, { align: "center" });

  const labelDocContratante = docContratante.length === 11 ? "CPF" : "CNPJ";
  const tipoPessoaContratante =
    docContratante.length === 11
      ? "pessoa física"
      : "pessoa jurídica de direito privado";
  const nomeContratante =
    dataContratante?.razao_social ||
    selectedData[0]?.detalhes?.contratante?.nome ||
    "NOME NÃO IDENTIFICADO";
  const enderecoContratanteFinal =
    formatFullAddress(dataContratante) || contractData.enderecoOpcional;
  const trechoEnderecoContratante = enderecoContratanteFinal
    ? `, com sede estabelecida em ${enderecoContratanteFinal}`
    : "";

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  const textoQualificacao =
    `CONTRATANTE: ${nomeContratante.toUpperCase()}, ${tipoPessoaContratante}, inscrita no ${labelDocContratante} sob nº ${formatDoc(docContratante)}${trechoEnderecoContratante}.\n\n` +
    `CONTRATADA: ${dataContratada?.razao_social || user.razao?.toUpperCase()}, pessoa jurídica de direito privado, inscrita no CNPJ sob nº ${formatDoc(docContratada)}, com sede estabelecida em ${formatFullAddress(dataContratada) || "Endereço não informado"}, neste ato representada conforme seus atos constitutivos por seu administrador Sr(a). ${getSocioAdmin(dataContratada, user.name).toUpperCase()}.\n\n` +
    `As partes acima qualificadas, têm entre si, justo e contratado o presente instrumento, que se regerá pelas cláusulas e condições adiante descritas:`;

  const splitQualificacao = doc.splitTextToSize(
    textoQualificacao,
    contentWidth,
  );
  doc.text(splitQualificacao, margin, 45, {
    align: "justify",
    maxWidth: contentWidth,
  });

  let currentY = 45 + splitQualificacao.length * 5 + 10;

  // CLÁUSULA PRIMEIRA
  doc.setFont("helvetica", "bold");
  doc.text(
    "CLÁUSULA PRIMEIRA – DO OBJETO E DA NATUREZA DO SERVIÇO",
    margin,
    currentY,
  );
  doc.setFont("helvetica", "normal");
  currentY += 8;

  const introObjeto = `1.1. O presente contrato tem por objeto a prestação de serviços especializados de transporte rodoviário de passageiros, na modalidade de fretamento para deslocamento de ${motivo}, operado com total autonomia técnica pela CONTRATADA.\n1.2. Para a execução do objeto, a CONTRATADA disponibiliza ${selectedData.length} veículo(s) devidamente vistoriado(s) e autorizado(s) pelos órgãos competentes, conforme especificações técnicas abaixo:`;
  const splitIntro = doc.splitTextToSize(introObjeto, contentWidth);
  doc.text(splitIntro, margin, currentY, {
    align: "justify",
    maxWidth: contentWidth,
  });
  currentY += splitIntro.length * 5 + 5;

  selectedData.forEach((v, index) => {
    if (currentY > marginBottomLimit - 20) {
      doc.addPage();
      currentY = 20;
    }
    doc.setFont("helvetica", "bold");
    doc.text(
      `${String(index + 1).padStart(2, "0")}. ESPECIFICAÇÕES DO VEÍCULO PLACA ${v.placa.toUpperCase()}:`,
      margin,
      currentY,
    );
    doc.setFont("helvetica", "normal");
    currentY += 5;
    const descVeiculo = `Veículo marca/modelo conforme registro, chassi nº ${v.detalhes?.veiculo?.chassi.toUpperCase() || "---"}, com número de ${v.detalhes?.viagem?.qtdePessoas || "---"} passageiros a ser transportados. O itinerário compreende o ponto de origem em ${v.detalhes?.viagem?.municipioOrigem?.split("-")[1] || ""}/${getSiglaByCodigo(v.detalhes?.viagem?.ufOrigemCod)} com destino final em ${v.detalhes?.viagem?.municipioDestino?.split("-")[1] || ""}/${getSiglaByCodigo(v.detalhes?.viagem?.ufDestinoCod)}. A prestação iniciou-se em ${v.detalhes?.viagem?.dtInicio} às ${v.detalhes?.viagem?.hrInicio}.`;
    const splitDesc = doc.splitTextToSize(descVeiculo, contentWidth - 10);
    doc.text(splitDesc, margin + 5, currentY, {
      align: "justify",
      maxWidth: contentWidth - 10,
    });
    currentY += splitDesc.length * 5 + 8;
  });

  // CLÁUSULA SEGUNDA
  if (currentY > marginBottomLimit - 30) {
    doc.addPage();
    currentY = 20;
  }
  doc.setFont("helvetica", "bold");
  doc.text(
    "CLÁUSULA SEGUNDA – DO PREÇO, FATURAMENTO E FORMA DE PAGAMENTO",
    margin,
    currentY,
  );
  doc.setFont("helvetica", "normal");
  currentY += 8;
  const valorNum = parseFloat(
    contractData.valorTotal.toString().replace(",", "."),
  );
  const textoPreco = `2.1. Pela prestação dos serviços objeto deste contrato, a CONTRATANTE pagará à CONTRATADA a importância líquida e certa de ${valorNum.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} (${valorPorExtenso(valorNum).toUpperCase()}).\n2.2. No preço ajustado estão incluídas todas as despesas diretas ou indiretas, tais como combustíveis, lubrificantes, manutenção, salários de motoristas, encargos sociais, tributos federais, estaduais e municipais, seguros e quaisquer outras despesas necessárias à execução do serviço.\n2.3. O pagamento será efetuado mediante apresentação da nota fiscal correspondente, observados os prazos acordados entre as partes.`;
  const splitPreco = doc.splitTextToSize(textoPreco, contentWidth);
  doc.text(splitPreco, margin, currentY, {
    align: "justify",
    maxWidth: contentWidth,
  });
  currentY += splitPreco.length * 5 + 10;

  // CLÁUSULA TERCEIRA
  if (currentY > marginBottomLimit - 40) {
    doc.addPage();
    currentY = 20;
  }
  doc.setFont("helvetica", "bold");
  doc.text(
    "CLÁUSULA TERCEIRA – DAS RESPONSABILIDADES E PROTEÇÃO DE DADOS (LGPD)",
    margin,
    currentY,
  );
  doc.setFont("helvetica", "normal");
  currentY += 8;
  const responsabilidades = [
    "3.1. A CONTRATADA obriga-se a manter os veículos em perfeitas condições de segurança, higiene e conservação, bem como manter motoristas habilitados e treinados.",
    "3.2. A CONTRATANTE assume a responsabilidade pela conduta de seus passageiros, bem como pela exatidão da lista de passageiros fornecida para fins de seguro.",
    "3.3. As partes declaram-se cientes e obrigam-se a cumprir a Lei nº 13.709/2018 (LGPD), garantindo que o tratamento de dados pessoais dos passageiros ocorra exclusivamente para o cumprimento de obrigações legais, fiscais e de segurança do transporte.",
    "3.4. A CONTRATADA mantém seguro de responsabilidade civil para cobertura de danos aos passageiros e terceiros, conforme exigido pela legislação vigente (ANTT/DER).",
  ];
  responsabilidades.forEach((t) => {
    const splitT = doc.splitTextToSize(t, contentWidth);
    doc.text(splitT, margin, currentY, {
      align: "justify",
      maxWidth: contentWidth,
    });
    currentY += splitT.length * 5 + 3;
  });

  // FORO
  currentY += 10;
  if (currentY > marginBottomLimit - 10) {
    doc.addPage();
    currentY = 20;
  }
  doc.setFont("helvetica", "bold");
  doc.text("CLÁUSULA QUARTA – DO FORO", margin, currentY);
  doc.setFont("helvetica", "normal");
  currentY += 7;
  const cidadeForo = dataContratada?.municipio || "TURMALINA";
  const ufForo = dataContratada?.uf || "MG";
  doc.text(
    `As partes elegem o foro da comarca de ${cidadeForo}/${ufForo} para dirimir quaisquer dúvidas ou controvérsias oriundas deste contrato, com renúncia expressa a qualquer outro.`,
    margin,
    currentY,
    { align: "justify", maxWidth: contentWidth },
  );

  // ASSINATURAS
  currentY += 25;
  if (currentY > marginBottomLimit - 40) {
    doc.addPage();
    currentY = 20;
  }
  doc.text(
    `${cidadeForo}/${ufForo}, ${new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}.`,
    margin,
    currentY,
  );
  currentY += 35;
  doc.line(margin, currentY, margin + 70, currentY);
  doc.line(pageWidth - margin - 70, currentY, pageWidth - margin, currentY);
  currentY += 5;
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text("CONTRATANTE", margin + 35, currentY, { align: "center" });
  doc.text("CONTRATADA", pageWidth - margin - 35, currentY, {
    align: "center",
  });
  currentY += 4;
  doc.setFont("helvetica", "normal");
  doc.text(
    nomeContratante.substring(0, 45).toUpperCase(),
    margin + 35,
    currentY,
    { align: "center", maxWidth: 70 },
  );
  doc.text(
    (dataContratada?.razao_social || user.razao || "CONTRATADA")
      .substring(0, 45)
      .toUpperCase(),
    pageWidth - margin - 35,
    currentY,
    { align: "center", maxWidth: 70 },
  );

  // PAGINAÇÃO FINAL
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.text(`${i}/${pageCount}`, pageWidth - margin, pageHeight - 10, {
      align: "right",
    });
  }

  doc.save(`CONTRATO_${motivo}_${nomeContratante.replace(/\s/g, "_")}.pdf`);
};
