import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { RFQ } from "../types/rfq.types";

const BLUE: [number, number, number] = [35, 79, 155];
const LIGHT_BLUE: [number, number, number] = [232, 239, 249];
const DARK: [number, number, number] = [35, 40, 48];
const MUTED: [number, number, number] = [100, 110, 125];
const BORDER: [number, number, number] = [205, 211, 220];
const MARGIN = 14;

const dateText = (value?: string | null) => {
  if (!value) return "Not specified";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not specified"
    : date.toLocaleDateString("en-IN");
};

const dateTimeText = (value?: string | null) => {
  if (!value) return "Not specified";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not specified"
    : date.toLocaleString("en-IN");
};

const addSection = (pdf: jsPDF, title: string, y: number): number => {
  const width = pdf.internal.pageSize.getWidth() - MARGIN * 2;
  pdf.setFillColor(...BLUE);
  pdf.rect(MARGIN, y, width, 8, "F");
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.setTextColor(255, 255, 255);
  pdf.text(title, MARGIN + 3, y + 5.4);
  pdf.setTextColor(...DARK);
  return y + 12;
};

const addKeyValue = (
  pdf: jsPDF,
  label: string,
  value: string,
  y: number,
  labelWidth = 42
): number => {
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  if (y > pageHeight - 20) {
    pdf.addPage();
    y = 20;
  }

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(9);
  pdf.setTextColor(...DARK);
  pdf.text(`${label}:`, MARGIN, y);

  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(...DARK);
  const valueX = MARGIN + labelWidth;
  const maxWidth = pageWidth - MARGIN - valueX;
  const lines = pdf.splitTextToSize(value || "-", maxWidth);
  pdf.text(lines, valueX, y);

  return y + Math.max(7, lines.length * 5);
};

const addTable = (
  pdf: jsPDF,
  y: number,
  head: string[][],
  body: (string | number)[][],
  options: Record<string, unknown> = {}
) => {
  autoTable(pdf, {
    startY: y,
    head,
    body,
    theme: "grid",
    margin: { left: MARGIN, right: MARGIN },
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 3,
      textColor: DARK,
      lineColor: BORDER,
      lineWidth: 0.2,
      overflow: "linebreak",
      valign: "middle",
    },
    headStyles: {
      fillColor: LIGHT_BLUE,
      textColor: DARK,
      fontStyle: "bold",
      fontSize: 8,
    },
    alternateRowStyles: {
      fillColor: [249, 250, 252],
    },
    ...options,
  });
  return (pdf as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable
    .finalY;
};

const validateRFQ = (rfq: RFQ): string[] => {
  const errors: string[] = [];
  if (!rfq.rfqNumber?.trim()) {
    errors.push("RFQ number is missing.");
  }
  if (!rfq.purchaseRequestId?.trim()) {
    errors.push("Purchase Request number is missing.");
  }
  if (!rfq.rfqDate || Number.isNaN(new Date(rfq.rfqDate).getTime())) {
    errors.push("RFQ date is missing or invalid.");
  }
  if (
    !rfq.submissionDeadline ||
    Number.isNaN(new Date(rfq.submissionDeadline).getTime())
  ) {
    errors.push("Submission deadline is missing or invalid.");
  }
  if (!rfq.items?.length) {
    errors.push("At least one item is required.");
  } else {
    rfq.items.forEach((item, index) => {
      if (!item.itemCode?.trim()) {
        errors.push(`Item ${index + 1}: item code is missing.`);
      }
      if (!item.itemName?.trim()) {
        errors.push(`Item ${index + 1}: item name is missing.`);
      }
      const quantity = Number(item.requestedQty);
      if (!Number.isFinite(quantity) || quantity <= 0) {
        errors.push(`Item ${index + 1}: quantity must be greater than zero.`);
      }
    });
  }
  if (!rfq.vendors?.length) {
    errors.push("At least one vendor is required.");
  } else {
    rfq.vendors.forEach((vendor, index) => {
      if (!vendor.vendorName?.trim()) {
        errors.push(`Vendor ${index + 1}: vendor name is missing.`);
      }
    });
  }
  return errors;
};

export const generateRFQPdf = (rfq: RFQ, logoDataUrl?: string) => {
  const errors = validateRFQ(rfq);
  if (errors.length) {
    throw new Error(
      `Complete the RFQ before downloading:\n• ${errors.join("\n• ")}`
    );
  }

  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  // ── Header ──────────────────────────────────────────────────────────────
    pdf.setFont("helvetica", "bold");
  pdf.setFontSize(16);
  pdf.setTextColor(...DARK);
  pdf.text("REQUEST FOR QUOTATION", MARGIN, 16);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(...MUTED);
  pdf.text(rfq.rfqNumber || "", MARGIN, 22);

  // Logo (right aligned)
  const logoWidth = 28;
  const logoHeight = 16;
  const logoX = pageWidth - MARGIN - logoWidth;

  const drawTextLogo = () => {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(20);
    pdf.setTextColor(...BLUE);
    pdf.text("biznex", pageWidth - MARGIN, 20, { align: "right" });
  };

  if (logoDataUrl) {
    try {
      pdf.addImage(
        logoDataUrl,
        "PNG",
        logoX,
        10,
        logoWidth,
        logoHeight,
        undefined,
        "FAST"
      );
    } catch {
      drawTextLogo();
    }
  } else {
    drawTextLogo();
  }

  // Thin separator line under header
  pdf.setDrawColor(...BORDER);
  pdf.setLineWidth(0.4);
  pdf.line(MARGIN, 30, pageWidth - MARGIN, 30);

  let y = 38;

  // ── 1. RFQ Identification ───────────────────────────────────────────────
  y = addSection(pdf, "RFQ DETAILS", y);

  const rfqDetails: [string, string][] = [
    ["RFQ Number", rfq.rfqNumber],
    ["PR No.", rfq.purchaseRequest?.prNo || rfq.purchaseRequestId],
    ["RFQ Date", dateText(rfq.rfqDate)],
    ["Submission Deadline", dateTimeText(rfq.submissionDeadline)],
    ["Currency", rfq.currency || "INR"],
  ];

  // Two-column layout for key details
  const col1X = MARGIN;
  const col2X = pageWidth / 2 + 4;
  const labelW = 38;
  let leftY = y;
  let rightY = y;

  rfqDetails.forEach(([label, value], index) => {
    const isLeft = index % 2 === 0;
    const x = isLeft ? col1X : col2X;
    let currentY = isLeft ? leftY : rightY;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8);
    pdf.setTextColor(...MUTED);
    pdf.text(label, x, currentY);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(...DARK);
    const lines = pdf.splitTextToSize(value || "-", pageWidth / 2 - MARGIN - labelW - 6);
    pdf.text(lines, x, currentY + 4.5);

    const blockHeight = 4.5 + lines.length * 4.2 + 4;
    if (isLeft) leftY += blockHeight;
    else rightY += blockHeight;
  });

  y = Math.max(leftY, rightY) + 4;

  // ── 2. Items Table ──────────────────────────────────────────────────────
  if (y > pageHeight - 70) {
    pdf.addPage();
    y = 20;
  }

  y = addSection(pdf, "ITEMS / SERVICES", y);

  y = addTable(
    pdf,
    y,
    [
      [
        "No.",
        "Item Code",
        "Item / Service Description",
        "Qty",
        "Required Date",
        "Delivery Location",
      ],
    ],
    rfq.items.map((item, index) => [
      index + 1,
      item.itemCode,
      item.itemName,
      String(item.requestedQty),
      dateText(item.requiredDate),
      rfq.deliveryAddress?.trim() || "-",
    ]),
    {
      styles: { fontSize: 7.5, cellPadding: 2.5 },
      columnStyles: {
        0: { cellWidth: 10, halign: "center" },
        1: { cellWidth: 26 },
        2: { cellWidth: 55 },
        3: { cellWidth: 14, halign: "center" },
        4: { cellWidth: 26, halign: "center" },
        5: { cellWidth: "auto" },
      },
    }
  );

  y += 10;

  // ── 3. Commercial Terms ─────────────────────────────────────────────────
  if (y > pageHeight - 40) {
    pdf.addPage();
    y = 20;
  }

  y = addSection(pdf, "COMMERCIAL TERMS", y);

  const commercialTerms: [string, string | undefined | null][] = [
    ["Terms & Conditions", rfq.termsAndConditions],
    ["Delivery Terms", rfq.deliveryTerms],
    ["Payment Terms", rfq.paymentTerms],
    ["Submission Deadline", dateTimeText(rfq.submissionDeadline)],
    ["Currency", rfq.currency || "INR"],
    [
      "Remarks",
      rfq.notes ||
        rfq.items
          .map((item) => item.remarks?.trim())
          .filter(Boolean)
          .join("\n"),
    ],
  ];

  commercialTerms.forEach(([label, value]) => {
    if (!value?.trim()) return;
    y = addKeyValue(pdf, label, value.trim(), y, 48);
  });

  // ── Footer on every page ────────────────────────────────────────────────
  const totalPages = pdf.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    pdf.setPage(i);
    pdf.setDrawColor(...BORDER);
    pdf.setLineWidth(0.3);
    pdf.line(MARGIN, pageHeight - 12, pageWidth - MARGIN, pageHeight - 12);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7.5);
    pdf.setTextColor(...MUTED);
    pdf.text("Generated by Biznex", MARGIN, pageHeight - 7);
    pdf.text(
      `Page ${i} of ${totalPages}`,
      pageWidth - MARGIN,
      pageHeight - 7,
      { align: "right" }
    );
  }

  pdf.save(`${rfq.rfqNumber || "Biznex-RFQ"}.pdf`);
};