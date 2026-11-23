import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type {
  ApiValue,
  PurchaseEntry,
  PurchaseEntryItem,
} from "../types/purchase.types";
import { formatDate } from "../utils/format";

export interface PurchaseBillParty {
  name: string;
  address: string[];
  email?: string;
  phone?: string;
  gstin?: string;
  pan?: string;
}

export interface PurchaseBillLine {
  description: string;
  sku: string;
  quantity: string;
  unit: string;
  rate: string;
  discount: string;
  tax: string;
  amount: string;
}

export interface PurchaseBillDocument {
  entry: PurchaseEntry;
  supplier: PurchaseBillParty;
  buyer: PurchaseBillParty;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  lines: PurchaseBillLine[];
  customization?: PurchaseBillCustomization;
}

export interface PurchaseBillCustomization {
  title: string;
  accentColor: string;
  showOwner: boolean;
  showSku: boolean;
  showUnit: boolean;
  showDiscount: boolean;
  showTax: boolean;
  showTotals: boolean;
  showBuyerTaxIds: boolean;
  showSupplierTaxIds: boolean;
  note: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
}

const numberValue = (value: ApiValue | undefined) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const money = (value: ApiValue | undefined) =>
  value === null || value === undefined || value === ""
    ? "—"
    : `INR ${numberValue(value).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

const quantity = (value: ApiValue | undefined) => {
  if (value === null || value === undefined || value === "") return "—";
  return numberValue(value).toLocaleString("en-IN", {
    maximumFractionDigits: 3,
  });
};

const tableAmount = (value: string) => {
  const normalized = value.replace(/[^\d.-]/g, "");
  const parsed = Number(normalized);
  return normalized && Number.isFinite(parsed)
    ? parsed.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : value;
};

const itemTax = (item: PurchaseEntryItem) => {
  if (item.taxAmount !== null && item.taxAmount !== undefined) {
    return numberValue(item.taxAmount);
  }
  return (
    numberValue(item.cgst) +
    numberValue(item.sgst) +
    numberValue(item.igst) +
    numberValue(item.cess)
  );
};

const rgbFromHex = (value: string): [number, number, number] => {
  const match = /^#?([0-9a-f]{6})$/i.exec(value);
  if (!match) return [37, 99, 235];
  const color = match[1];
  return [
    Number.parseInt(color.slice(0, 2), 16),
    Number.parseInt(color.slice(2, 4), 16),
    Number.parseInt(color.slice(4, 6), 16),
  ];
};

const addParty = (
  pdf: jsPDF,
  title: string,
  party: PurchaseBillParty,
  x: number,
  y: number,
  width: number,
  extraLines: string[],
  showTaxIds: boolean,
) => {
  const details = [
    ...party.address,
    party.email ? `Email: ${party.email}` : "",
    party.phone ? `Phone: ${party.phone}` : "",
    showTaxIds && party.gstin ? `GSTIN: ${party.gstin}` : "",
    showTaxIds && party.pan ? `PAN: ${party.pan}` : "",
    ...extraLines,
  ].filter(Boolean);
  const nameLines = pdf.splitTextToSize(party.name || "—", width - 8) as string[];
  const detailLines = details.flatMap((line) =>
    pdf.splitTextToSize(line, width - 8) as string[],
  );
  const height = Math.max(30, 19 + (nameLines.length + detailLines.length) * 4);

  pdf.setDrawColor(215, 221, 230);
  pdf.roundedRect(x, y, width, height, 2, 2);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(8);
  pdf.setTextColor(100, 116, 139);
  pdf.text(title.toUpperCase(), x + 4, y + 6);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(8.5);
  pdf.setTextColor(30, 41, 59);
  pdf.text(nameLines, x + 4, y + 12);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.text(detailLines, x + 4, y + 16 + (nameLines.length - 1) * 4);

  return height;
};

export function createPurchaseBillPdf(document: PurchaseBillDocument): jsPDF {
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const entry = document.entry;
  const customization = document.customization;
  const accentColor = rgbFromHex(customization?.accentColor ?? "#2563eb");
  const title = customization?.title.trim() || "PURCHASE BILL";

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  pdf.setTextColor(...accentColor);
  const titleLines = pdf.splitTextToSize(title, 100) as string[];
  pdf.text(titleLines, margin, 20);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(100, 116, 139);
  const subtitleY = 20 + titleLines.length * 6 + 1;
  pdf.text("Supplier invoice record", margin, subtitleY);

  const metadata = [
    ["Invoice No.", String(entry.invoiceNumber || "—")],
    ["Invoice Date", formatDate(entry.invoiceDate as string)],
    ["Reference", String(entry.referenceNo || "—")],
    ["Status", String(entry.status || "—").replaceAll("_", " ")],
  ];
  let metadataY = 12;
  metadata.forEach(([label, value]) => {
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(71, 85, 105);
    pdf.text(`${label}:`, pageWidth - margin - 48, metadataY);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(30, 41, 59);
    pdf.text(value, pageWidth - margin, metadataY, { align: "right" });
    metadataY += 5;
  });

  const columnGap = 6;
  const partyWidth = (contentWidth - columnGap) / 2;
  const partiesY = Math.max(33, subtitleY + 7);
  const buyerHeight = addParty(
    pdf,
    "Business / Buyer",
    document.buyer,
    margin,
    partiesY,
    partyWidth,
    [
      customization?.showOwner === false
        ? ""
        : customization?.ownerName || document.ownerName
          ? `Owner: ${customization?.ownerName || document.ownerName}`
          : "",
      customization?.showOwner === false
        ? ""
        : customization?.ownerEmail || document.ownerEmail
          ? `Owner email: ${customization?.ownerEmail || document.ownerEmail}`
          : "",
      customization?.showOwner === false
        ? ""
        : customization?.ownerPhone || document.ownerPhone
          ? `Owner phone: ${customization?.ownerPhone || document.ownerPhone}`
          : "",
    ],
    customization?.showBuyerTaxIds !== false,
  );
  const supplierHeight = addParty(
    pdf,
    "Supplier / Vendor",
    document.supplier,
    margin + partyWidth + columnGap,
    partiesY,
    partyWidth,
    [],
    customization?.showSupplierTaxIds !== false,
  );
  let tableY = partiesY + Math.max(buyerHeight, supplierHeight) + 7;

  const columns = [
    { key: "#", width: 8, align: "center" as const },
    { key: "Product / Details", width: "auto" as const, align: "left" as const },
    { key: "Qty", width: 13, align: "right" as const },
    ...(customization?.showUnit !== false
      ? [{ key: "Unit", width: 20, align: "center" as const }]
      : []),
    { key: "Rate", width: 20, align: "right" as const },
    ...(customization?.showDiscount !== false
      ? [{ key: "Discount", width: 18, align: "right" as const }]
      : []),
    ...(customization?.showTax !== false
      ? [{ key: "Tax", width: 18, align: "right" as const }]
      : []),
    { key: "Amount", width: 22, align: "right" as const },
  ];
  const headers = columns.map((column) => column.key);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7.5);
  pdf.setTextColor(100, 116, 139);
  pdf.text("All amounts in INR", pageWidth - margin, tableY - 2, {
    align: "right",
  });

  autoTable(pdf, {
    startY: tableY + 1,
    margin: { left: margin, right: margin, bottom: 18 },
    head: [headers],
    body: document.lines.map((line, index) => {
      const row = [
        String(index + 1),
        [
          line.description,
          customization?.showSku === false || !line.sku ? "" : `SKU: ${line.sku}`,
        ]
          .filter(Boolean)
          .join("\n"),
        line.quantity,
      ];
      if (customization?.showUnit !== false) row.push(line.unit);
      row.push(tableAmount(line.rate));
      if (customization?.showDiscount !== false) row.push(tableAmount(line.discount));
      if (customization?.showTax !== false) row.push(tableAmount(line.tax));
      row.push(tableAmount(line.amount));
      return row;
    }),
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 8.5,
      cellPadding: { top: 3, right: 2.5, bottom: 3, left: 2.5 },
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.15,
      overflow: "linebreak",
      valign: "middle",
    },
    headStyles: {
      fillColor: accentColor,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8,
      minCellHeight: 9,
    },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: Object.fromEntries(
      columns.map((column, index) => [
        index,
        { cellWidth: column.width, halign: column.align },
      ]),
    ),
  });

  tableY = (pdf as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? tableY;
  let totalsEndY: number | null = null;
  if (customization?.showTotals !== false) {
    const totals: [string, ApiValue | undefined][] = [
      ["Subtotal", entry.subtotal],
      ["Discount", entry.discount],
      ["Taxable amount", entry.taxableAmount],
      ["CGST", entry.cgst],
      ["SGST", entry.sgst],
      ["IGST", entry.igst],
      ["Cess", entry.cess],
      ["Round off", entry.roundOff],
    ];
    const totalBlockHeight = totals.length * 5 + 21;
    if (tableY + totalBlockHeight > pageHeight - 16) {
      pdf.addPage();
      tableY = margin;
    }

    let totalY = tableY + 8;
    const amountX = pageWidth - margin;
    totals.forEach(([label, value]) => {
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.setTextColor(71, 85, 105);
      pdf.text(label, amountX - 56, totalY, { align: "right" });
      pdf.setTextColor(30, 41, 59);
      pdf.text(money(value), amountX, totalY, { align: "right" });
      totalY += 5;
    });

    pdf.setDrawColor(203, 213, 225);
    pdf.line(amountX - 62, totalY, amountX, totalY);
    totalY += 6;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(30, 41, 59);
    pdf.text("Grand total", amountX - 56, totalY, { align: "right" });
    pdf.text(money(entry.grandTotal), amountX, totalY, { align: "right" });
    totalY += 6;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(71, 85, 105);
    pdf.text(`Paid: ${money(entry.paidAmount)}`, amountX - 56, totalY, { align: "right" });
    pdf.text(`Balance: ${money(entry.balanceAmount)}`, amountX, totalY, { align: "right" });
    totalsEndY = totalY + 8;
  }

  let noteY =
    totalsEndY ??
    ((pdf as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? tableY) + 8;
  if (customization?.note.trim()) {
    const noteLines = pdf.splitTextToSize(customization.note.trim(), contentWidth) as string[];
    if (noteY + noteLines.length * 4 > pageHeight - 14) {
      pdf.addPage();
      noteY = margin;
    }
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(71, 85, 105);
    pdf.text(noteLines, margin, noteY);
  }

  const pageCount = pdf.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    pdf.setPage(page);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7);
    pdf.setTextColor(148, 163, 184);
    pdf.text("Generated by Biznex", margin, pageHeight - 7);
    pdf.text(`Page ${page} of ${pageCount}`, pageWidth - margin, pageHeight - 7, {
      align: "right",
    });
  }

  return pdf;
}

export function downloadPurchaseBillPdf(document: PurchaseBillDocument) {
  const filePart = String(document.entry.invoiceNumber || "purchase-bill")
    .replace(/[^\w.-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  createPurchaseBillPdf(document).save(`${filePart || "purchase-bill"}.pdf`);
}

export const purchaseBillItemTax = itemTax;
export const formatPurchaseBillMoney = money;
export const formatPurchaseBillQuantity = quantity;
