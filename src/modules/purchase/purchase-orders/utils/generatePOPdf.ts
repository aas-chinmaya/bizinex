import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { PurchaseOrder } from "@/modules/purchase/purchase-orders/types/Purchaseorder.types";

// jsPDF's built-in fonts can't draw the ₹ symbol, so amounts use the currency code
const money = (v: string | number, currency = "INR") =>
  `${currency} ${Number(v).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const fmtDate = (d?: string | null) =>
  d ? new Date(d).toLocaleDateString("en-IN") : "—";

type RGB = [number, number, number];

const BLUE: RGB = [47, 108, 196];
const LIGHT_BLUE: RGB = [235, 242, 253];
const BORDER: RGB = [205, 210, 218];
const TEXT: RGB = [25, 25, 25];
const MUTED: RGB = [110, 110, 110];

export interface POPdfCompany {
  /** Shown under the logo */
  name?: string;
  address?: string;
}

export function generatePOPdf(
  po: PurchaseOrder,
  logoDataUrl?: string | null,
  company?: POPdfCompany,
) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const contentW = pageWidth - margin * 2;
  let y = margin;

  const setText = (c: RGB = TEXT) => doc.setTextColor(c[0], c[1], c[2]);

  // ---------------------------------------------------------------- Title
  doc.setFont("helvetica", "normal");
  doc.setFontSize(30);
  setText(MUTED);
  doc.text("PURCHASE ORDER", pageWidth - margin, y + 28, { align: "right" });

  // ---------------------------------------------------------------- Logo
  const logoY = y + 50;
  if (logoDataUrl) {
    try {
      const format = logoDataUrl.startsWith("data:image/jpeg") ? "JPEG" : "PNG";
      doc.addImage(logoDataUrl, format, margin, logoY, 60, 60);
    } catch {
      /* ignore bad logo */
    }
  }

  // ---------------------------------------------------------------- Company + PO meta
  y = logoY + 78;
  doc.setFontSize(10);
  setText();

  if (company?.name || company?.address) {
    const compLines = doc.splitTextToSize(
      [company?.name, company?.address].filter(Boolean).join("\n"),
      contentW / 2,
    );
    doc.text(compLines, margin, y);
  }

  const metaLabelX = pageWidth - margin - 170;
  const metaValueX = pageWidth - margin;
  const meta: [string, string][] = [
    ["PO No:", po.poNumber],
    ["PO Date:", fmtDate(po.poDate)],
    ["Status:", po.status.replace(/_/g, " ")],
  ];
  meta.forEach(([label, value], i) => {
    doc.setFont("helvetica", "bold");
    doc.text(label, metaLabelX, y + i * 16);
    doc.setFont("helvetica", "normal");
    doc.text(value, metaValueX, y + i * 16, { align: "right" });
  });

  y += meta.length * 16 + 14;

  // ---------------------------------------------------------------- Vendor / Ship To boxes
  const vendorName =
    po.vendor?.vendorName?.trim() ?? po.vendor?.name ?? po.vendor?.companyName ?? po.vendorId;

  const gap = 20;
  const boxW = (contentW - gap) / 2;
  const headerH = 22;
  const pad = 10;
  const lineH = 14;

  type KV = { label?: string; value: string };

  const layoutKV = (items: KV[], width: number) => {
    doc.setFontSize(10);
    return items.map((item) => {
      let labelW = 0;
      if (item.label) {
        doc.setFont("helvetica", "bold");
        labelW = doc.getTextWidth(item.label + " ");
      }
      doc.setFont("helvetica", "normal");
      const lines = doc.splitTextToSize(item.value, width - pad * 2 - labelW) as string[];
      return { ...item, labelW, lines };
    });
  };

  const vendorItems: KV[] = [
    { label: "Supplier Name:", value: vendorName },
    ...(po.vendorQuotationNumber
      ? [{ label: "Quotation:", value: po.vendorQuotationNumber }]
      : []),
    ...(po.vendorQuotationDate
      ? [{ label: "Quotation Date:", value: fmtDate(po.vendorQuotationDate) }]
      : []),
  ];

  const shipItems: KV[] = [
    ...(po.deliveryAddress ? [{ label: "Ship to:", value: po.deliveryAddress }] : []),
    ...(po.billingAddress ? [{ label: "Bill to:", value: po.billingAddress }] : []),
    { label: "Expected Delivery:", value: fmtDate(po.expectedDeliveryDate) },
  ];

  const vLayout = layoutKV(vendorItems, boxW);
  const sLayout = layoutKV(shipItems, boxW);
  const bodyH = (l: ReturnType<typeof layoutKV>) =>
    l.reduce((s, i) => s + i.lines.length * lineH + 4, 0) + pad * 2 - 4;
  const boxBodyH = Math.max(bodyH(vLayout), bodyH(sLayout), 60);

  const drawBox = (
    x: number,
    title: string,
    layout: ReturnType<typeof layoutKV>,
  ) => {
    doc.setFillColor(...BLUE);
    doc.rect(x, y, boxW, headerH, "F");
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.7);
    doc.rect(x, y + headerH, boxW, boxBodyH, "S");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(255, 255, 255);
    doc.text(title, x + pad, y + 15);

    let ly = y + headerH + pad + 8;
    doc.setFontSize(10);
    layout.forEach((item) => {
      setText();
      if (item.label) {
        doc.setFont("helvetica", "bold");
        doc.text(item.label, x + pad, ly);
      }
      doc.setFont("helvetica", "normal");
      item.lines.forEach((line, idx) => {
        doc.text(line, x + pad + item.labelW, ly + idx * lineH);
      });
      ly += item.lines.length * lineH + 4;
    });
  };

  drawBox(margin, "Vendor", vLayout);
  drawBox(margin + boxW + gap, "Ship To:", sLayout);

  y += headerH + boxBodyH + 16;

  // ---------------------------------------------------------------- Reference strip
  const strip: [string, string][] = [
    ["Quotation No", po.vendorQuotationNumber || "—"],
    ["Quotation Date", po.vendorQuotationDate ? fmtDate(po.vendorQuotationDate) : "—"],
    ["Expected Delivery", fmtDate(po.expectedDeliveryDate)],
    ["Payment Terms", po.paymentTerms ? po.paymentTerms.split("\n")[0] : "—"],
  ];

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: "grid",
    head: [strip.map(([h]) => h)],
    body: [strip.map(([, v]) => v)],
    styles: {
      fontSize: 9.5,
      cellPadding: 6,
      lineColor: BORDER,
      lineWidth: 0.6,
      textColor: TEXT,
    },
    headStyles: { fillColor: BLUE, textColor: 255, fontStyle: "bold" },
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 16;

  // ---------------------------------------------------------------- Items
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: "grid",
    head: [["S.No", "Product Code", "Product Name", "Qty", "Units", "Rate", "Disc %", "Tax %", "Amount"]],
    body: po.items.map((i, idx) => [
      String(idx + 1),
      i.itemCode ?? "",
      i.itemName,
      String(Number(i.orderedQty)),
      i.unitName ?? "",
      money(i.unitPrice, po.currency),
      `${Number(i.discountPercent ?? 0)}%`,
      `${Number(i.taxRate ?? 0)}%`,
      money(i.lineTotal ?? 0, po.currency),
    ]),
    styles: {
      fontSize: 9,
      cellPadding: 6,
      lineColor: BORDER,
      lineWidth: 0.5,
      textColor: TEXT,
      valign: "middle",
    },
    headStyles: { fillColor: BLUE, textColor: 255, fontStyle: "bold", halign: "center" },
    columnStyles: {
      0: { cellWidth: 32, halign: "center" },
      1: { cellWidth: 62, halign: "center" },
      2: { cellWidth: "auto" },
      3: { halign: "right", cellWidth: 36 },
      4: { halign: "center", cellWidth: 36 },
      5: { halign: "right", cellWidth: 62 },
      6: { halign: "right", cellWidth: 38 },
      7: { halign: "right", cellWidth: 38 },
      8: { halign: "right", cellWidth: 72 },
    },
  });

  let afterTable = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;

  // ---------------------------------------------------------------- Totals
  const totalsW = 250;
  if (afterTable + 170 > pageHeight - margin) {
    doc.addPage();
    afterTable = margin - 12;
  }

  autoTable(doc, {
    startY: afterTable + 12,
    margin: { left: pageWidth - margin - totalsW, right: margin },
    theme: "grid",
    styles: {
      fontSize: 9.5,
      cellPadding: 6,
      lineColor: BORDER,
      lineWidth: 0.5,
      textColor: TEXT,
    },
    columnStyles: {
      0: { cellWidth: 110, fontStyle: "bold", lineWidth: 0 },
      1: { halign: "right" },
    },
    body: [
      ["Subtotal", money(po.subtotal, po.currency)],
      ["Discount", `- ${money(po.discountAmount, po.currency)}`],
      ["Taxable amount", money(po.taxableAmount, po.currency)],
      ["Tax", money(po.taxAmount, po.currency)],
      ["Shipping", money(po.shippingCharges, po.currency)],
      ["Other charges", money(po.otherCharges, po.currency)],
      ["Round off", money(po.roundOffAmount, po.currency)],
      [
        { content: "Grand total", styles: { fontStyle: "bold", fontSize: 10.5 } },
        {
          content: money(po.grandTotal, po.currency),
          styles: { fontStyle: "bold", fontSize: 10.5 },
        },
      ],
    ],
  });

  let ty = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 24;

  // ---------------------------------------------------------------- Terms
  const termsW = contentW;
  const tPad = 12;
  const innerW = termsW - tPad * 2;

  const sections: { title: string; text: string }[] = [
    { title: "Payment terms:", text: po.paymentTerms ?? "" },
    { title: "Delivery terms:", text: po.deliveryTerms ?? "" },
    { title: "Terms and conditions:", text: po.termsAndConditions ?? "" },
  ].filter((s) => s.text);

  doc.setFontSize(8.5);
  const laid = sections.map((s) => {
    doc.setFont("helvetica", "normal");
    return { ...s, lines: doc.splitTextToSize(s.text, innerW) as string[] };
  });

  if (laid.length) {
    const blockH =
      laid.reduce((sum, s) => sum + 12 + s.lines.length * 11 + 8, 0) + tPad * 2 - 8;

    if (ty + blockH > pageHeight - margin) {
      doc.addPage();
      ty = margin;
    }

    doc.setFillColor(...LIGHT_BLUE);
    doc.rect(margin, ty, termsW, blockH, "F");

    let cy = ty + tPad + 8;
    laid.forEach((s) => {
      setText();
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.text(s.title, margin + tPad, cy);
      doc.setFont("helvetica", "normal");
      doc.text(s.lines, margin + tPad, cy + 12);
      cy += 12 + s.lines.length * 11 + 8;
    });
  }

  doc.save(`${po.poNumber}.pdf`);
}