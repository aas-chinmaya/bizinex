
// import type { Invoice } from "../types/invoice.types";
// import type { InvoiceFormValues, InvoiceItemFormValues } from "../types/invoice-form.types";
// import type { TaxType } from "../types/invoice.types";


// /** Ensure API gets full ISO datetime (date-only inputs → start/end of day) */
// export function toIsoDateTime(
//   value: string | null | undefined,
//   endOfDay = false,
// ): string | null {
//   if (!value) return null;
//   const raw = String(value).trim();
//   if (!raw) return null;

//   if (/T\d{2}:\d{2}/.test(raw)) {
//     const d = new Date(raw);
//     return Number.isNaN(d.getTime()) ? null : d.toISOString();
//   }

//   if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
//     const [y, m, day] = raw.split("-").map(Number);
//     const d = endOfDay
//       ? new Date(y, m - 1, day, 23, 59, 59, 999)
//       : new Date(y, m - 1, day, 0, 0, 0, 0);
//     return d.toISOString();
//   }

//   const d = new Date(raw);
//   return Number.isNaN(d.getTime()) ? null : d.toISOString();
// }

// export function formatINR(value: number) {
//   return `${Number(value || 0).toLocaleString("en-IN", {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   })}`;
// }

// export function amountInWords(amount: number): string {
//   // thin wrapper — prefer shared if available
//   try {
//     // eslint-disable-next-line @typescript-eslint/no-require-imports
//     const { amountInWords: aw } = require("@/modules/sales/shared/utils/amount-in-words");
//     return aw(amount);
//   } catch {
//     return "";
//   }
// }

// function num(v: unknown) {
//   return Number(v) || 0;
// }


// export function normalizePaymentMethod(raw: unknown): string {
//   const s = String(raw || "CASH").trim().toUpperCase().replace(/\s+/g, "_");
//   const map: Record<string, string> = {
//     CASH: "CASH",
//     UPI: "UPI",
//     CARD: "CARD",
//     NET_BANKING: "NET_BANKING",
//     NETBANKING: "NET_BANKING",
//     BANK_TRANSFER: "NET_BANKING",
//     BANKTRANSFER: "NET_BANKING",
//     CHEQUE: "CASH",
//     OTHER: "CASH",
//   };
//   return map[s] || "CASH";
// }

// export function sanitizeBusinessLogo(raw: unknown): string | null {
//   if (raw == null) return null;
//   const s = String(raw).trim();
//   if (!s) return null;
//   if (/^https?:\/\//i.test(s)) {
//     if (s.length > 2000) return null;
//     if (/[<>"']/.test(s)) return null;
//     return s.slice(0, 2000);
//   }
//   if (!/^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(s)) {
//     return null;
//   }
//   if (s.length > 500_000) return null;
//   return s;
// }

// export function resolveTaxType(
//   sellerStateCode?: string | null,
//   placeOfSupplyCode?: string | null,
// ): TaxType {
//   if (!sellerStateCode || !placeOfSupplyCode) return "INTRA_STATE";
//   return String(sellerStateCode) === String(placeOfSupplyCode)
//     ? "INTRA_STATE"
//     : "INTER_STATE";
// }

// export function resolveFinancialYear(dateStr?: string | null) {
//   if (!dateStr) return "";
//   const d = new Date(dateStr);
//   if (Number.isNaN(d.getTime())) return "";
//   const y = d.getFullYear();
//   const m = d.getMonth() + 1;
//   // Indian FY Apr–Mar — full years (backend expects e.g. 2026-2027)
//   return m >= 4 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
// }

// export function emptyLineItem(): InvoiceItemFormValues {
//   return {
//     itemId: null,
//     itemName: "",
//     productName: "",
//     description: "",
//     hsnSacCode: "",
//     quantity: 1,
//     unit: "PCS",
//     rate: 0,
//     price: 0,
//     discountType: "PERCENTAGE",
//     discountValue: 0,
//     discount: 0,
//     taxRate: 18,
//     taxAmount: 0,
//     cgstRate: 9,
//     cgstAmount: 0,
//     sgstRate: 9,
//     sgstAmount: 0,
//     igstRate: 0,
//     igstAmount: 0,
//     amount: 0,
//     total: 0,
//     stockAvailable: null,
//   };
// }

// export function getDefaultInvoiceValues(): InvoiceFormValues {
//   return {
//     invoiceType: "B2B",
//     invoiceDate: new Date().toISOString().slice(0, 10),
//     financialYear: resolveFinancialYear(new Date().toISOString()),
//     customerId: null,
//     buyerName: "",
//     buyerCompanyName: "",
//     buyerPhone: "",
//     buyerEmail: null,
//     buyerGSTIN: "",
//     buyerPAN: "",
//     buyerType: "REGISTERED",
//     billingAddressLine1: "",
//     billingAddressLine2: "",
//     billingCity: "",
//     billingState: "",
//     billingStateCode: "",
//     billingPincode: "",
//     billingCountry: "India",
//     placeOfSupply: "",
//     placeOfSupplyCode: "",
//     taxType: "INTRA_STATE",
//     reverseCharge: false,
//     isExport: false,
//     isSEZ: false,
//     currency: "INR",
//     exchangeRate: 1,
//     items: [emptyLineItem()],
//     totalItems: 0,
//     totalQuantity: 0,
//     taxableAmount: 0,
//     discountAmount: 0,
//     cgstAmount: 0,
//     sgstAmount: 0,
//     igstAmount: 0,
//     cessAmount: 0,
//     roundOffAmount: 0,
//     grandTotal: 0,
//     tdsEntries: [],
//     tdsAmount: 0,
//     netPayableAmount: 0,
//     paymentStatus: "PENDING",
//     paymentMethod: "CASH",
//     paidAmount: 0,
//     pendingAmount: 0,
//     paymentDate: null,
//     transactionId: null,
//     receivedAccount: "",
//     notes: "",
//     termsAndConditions: "",
//     invoiceStatus: "DRAFT",
//   };
// }

// /** Map session business → seller fields */
// export function getSessionFormDefaults(
//   session: unknown,
// ): Partial<InvoiceFormValues> {
//   const s = (session ?? {}) as {
//     business?: Record<string, unknown> | null;
//     user?: Record<string, unknown> | null;
//   };
//   const b = (s.business || {}) as Record<string, unknown>;
//   return {
//     sellerTradeName: String(b.name || b.tradeName || ""),
//     sellerLegalName: String(b.legalName || b.name || ""),
//     sellerGSTIN: String(b.gstin || b.GSTIN || ""),
//     sellerPAN: String(b.pan || b.PAN || ""),
//     sellerPhone: String(b.phone || ""),
//     sellerEmail: (b.email as string) || null,
//     sellerAddressLine1: String(b.addressLine1 || b.address || ""),
//     sellerAddressLine2: String(b.addressLine2 || ""),
//     sellerCity: String(b.city || ""),
//     sellerState: String(b.state || ""),
//     sellerStateCode: String(b.stateCode || ""),
//     sellerPincode: String(b.pincode || ""),
//     sellerCountry: String(b.country || "India"),
//     businessLogo: sanitizeBusinessLogo(b.logo ?? b.businessLogo ?? b.logoUrl ?? null),
//   };
// }

// export function mapInvoiceToFormValues(
//   inv: Invoice,
// ): InvoiceFormValues {
//   return {
//     ...getDefaultInvoiceValues(),
//     invoiceType: inv.invoiceType || "B2B",
//     invoiceDate: inv.invoiceDate?.slice(0, 10) || "",
//     financialYear: inv.financialYear || resolveFinancialYear(inv.invoiceDate),
//     customerId: (inv as { customerId?: string | null }).customerId || null,
//     buyerName: inv.buyerName || "",
//     buyerCompanyName: inv.buyerCompanyName || "",
//     buyerPhone: inv.buyerPhone || "",
//     buyerEmail: inv.buyerEmail || null,
//     buyerGSTIN: inv.buyerGSTIN || "",
//     buyerPAN: inv.buyerPAN || "",
//     buyerType: inv.buyerType || "REGISTERED",
//     billingAddressLine1: inv.billingAddressLine1 || "",
//     billingAddressLine2: inv.billingAddressLine2 || "",
//     billingCity: inv.billingCity || "",
//     billingState: inv.billingState || "",
//     billingStateCode: inv.billingStateCode || "",
//     billingPincode: inv.billingPincode || "",
//     billingCountry: inv.billingCountry || "India",
//     shippingAddressLine1: inv.shippingAddressLine1 || "",
//     shippingAddressLine2: inv.shippingAddressLine2 || "",
//     shippingCity: inv.shippingCity || "",
//     shippingState: inv.shippingState || "",
//     shippingStateCode: inv.shippingStateCode || "",
//     shippingPincode: inv.shippingPincode || "",
//     shippingCountry: inv.shippingCountry || "",
//     placeOfSupply: inv.placeOfSupply || "",
//     placeOfSupplyCode: inv.placeOfSupplyCode || "",
//     taxType: inv.taxType || "INTRA_STATE",
//     reverseCharge: inv.reverseCharge ?? false,
//     isExport: inv.isExport ?? false,
//     isSEZ: inv.isSEZ ?? false,
//     currency: inv.currency || "INR",
//     exchangeRate: num(inv.exchangeRate) || 1,
//     items: (inv.items || []).map((it) => ({
//       id: it.id,
//       itemId: it.itemId,
//       productId: it.productId || "",
//       itemName: it.itemName || it.productName || "",
//       productName: it.productName || it.itemName || "",
//       itemCode: it.itemCode || "",
//       classification: it.classification || "GOODS",
//       quantity: num(it.quantity),
//       rate: num(it.rate ?? it.price),
//       price: num(it.price ?? it.rate),
//       discountType: it.discountType || "PERCENTAGE",
//       discountValue: num(it.discountValue ?? it.discount),
//       discount: num(it.discount ?? it.discountValue),
//       taxRate: num(it.taxRate ?? it.gstRate),
//       gstRate: num(it.gstRate ?? it.taxRate),
//       taxAmount: num(it.taxAmount),
//       total: num(it.total ?? it.amount),
//       amount: num(it.amount ?? it.total),
//       unit: it.unit || "",
//       hsnSacCode: (it as { hsnSacCode?: string; hsnSac?: string }).hsnSacCode || (it as { hsnSac?: string }).hsnSac || "",
//       description: it.description || "",
//       cgstAmount: num(it.cgstAmount),
//       sgstAmount: num(it.sgstAmount),
//       igstAmount: num(it.igstAmount),
//     })),
//     taxableAmount: num(inv.taxableAmount),
//     discountAmount: num(inv.discountAmount),
//     cgstAmount: num(inv.cgstAmount),
//     sgstAmount: num(inv.sgstAmount),
//     igstAmount: num(inv.igstAmount),
//     cessAmount: num(inv.cessAmount),
//     roundOffAmount: num(inv.roundOffAmount),
//     grandTotal: num(inv.grandTotal),
//     tdsEntries: Array.isArray((inv as { tdsEntries?: unknown }).tdsEntries)
//       ? ((inv as { tdsEntries: { section?: string; rate?: number; amount?: number }[] }).tdsEntries || []).map((t) => ({
//           section: String(t.section || "").trim(),
//           rate: num(t.rate),
//           amount: num(t.amount),
//         }))
//       : [],
//     tdsAmount: num((inv as { tdsAmount?: number }).tdsAmount),
//     netPayableAmount: num((inv as { netPayableAmount?: number }).netPayableAmount) ||
//       Math.max(0, num(inv.grandTotal) - num((inv as { tdsAmount?: number }).tdsAmount)),
//     paymentStatus: inv.paymentStatus || "PENDING",
//     paymentMethod: normalizePaymentMethod(inv.paymentMethod),
//     paidAmount: num(inv.paidAmount),
//     pendingAmount: num(inv.pendingAmount),
//     paymentDate: inv.paymentDate ? String(inv.paymentDate).slice(0, 10) : null,
//     transactionId: inv.transactionId || null,
//     receivedAccount: inv.receivedAccount || "",
//     notes: inv.notes || "",
//     termsAndConditions: inv.termsAndConditions || "",
//     invoiceStatus: inv.invoiceStatus || "DRAFT",
//     sellerTradeName: inv.sellerTradeName || "",
//     sellerLegalName: inv.sellerLegalName || "",
//     sellerGSTIN: inv.sellerGSTIN || "",
//     sellerPAN: inv.sellerPAN || "",
//     sellerPhone: inv.sellerPhone || "",
//     sellerEmail: inv.sellerEmail || null,
//     sellerAddressLine1: inv.sellerAddressLine1 || "",
//     sellerAddressLine2: inv.sellerAddressLine2 || "",
//     sellerCity: inv.sellerCity || "",
//     sellerState: inv.sellerState || "",
//     sellerStateCode: inv.sellerStateCode || "",
//     sellerPincode: inv.sellerPincode || "",
//     sellerCountry: inv.sellerCountry || "India",
//     businessLogo: (inv as { businessLogo?: string | null }).businessLogo || null,
//   };
// }

// function lineTotals(item: InvoiceItemFormValues, taxType: TaxType) {
//   const qty = num(item.quantity);
//   const rate = num(item.rate ?? item.price);
//   const discVal = num(item.discountValue ?? item.discount);
//   const dtype = item.discountType || "PERCENTAGE";
//   let taxable = qty * rate;
//   if (dtype === "PERCENTAGE") taxable -= (taxable * discVal) / 100;
//   else taxable -= discVal;
//   taxable = Math.max(0, taxable);
//   const taxRate = num(item.taxRate ?? item.gstRate);
//   const tax = (taxable * taxRate) / 100;
//   const half = tax / 2;
//   const isInter = taxType === "INTER_STATE";
//   return {
//     ...item,
//     taxableAmount: taxable,
//     taxAmount: tax,
//     cgstRate: isInter ? 0 : taxRate / 2,
//     sgstRate: isInter ? 0 : taxRate / 2,
//     igstRate: isInter ? taxRate : 0,
//     cgstAmount: isInter ? 0 : half,
//     sgstAmount: isInter ? 0 : half,
//     igstAmount: isInter ? tax : 0,
//     amount: taxable,
//     total: taxable + tax,
//   };
// }

// /**
//  * Recalculate line + invoice totals from current form values.
//  * @param roundOffEnabled when true, auto nearest-rupee round-off;
//  *   when false, force 0; when undefined, keep existing roundOffAmount.
//  */
// export function applyTotalsToValues(
//   values: InvoiceFormValues,
//   _roundOffEnabled?: boolean,
// ): InvoiceFormValues {
//   const taxType = (values.taxType || "INTRA_STATE") as TaxType;

//   const items = (values.items || []).map((it) => {
//     const normalized = {
//       ...it,
//       unitPrice: num(it.rate ?? it.price),
//       rate: num(it.rate ?? it.price),
//       price: num(it.price ?? it.rate),
//       taxRate: num(it.taxRate ?? it.gstRate),
//       gstRate: num(it.gstRate ?? it.taxRate),
//       discountValue: num(it.discountValue ?? it.discount),
//       discount: num(it.discount ?? it.discountValue),
//     };
//     const calc = calcLine(normalized, taxType);
//     return {
//       ...normalized,
//       taxableAmount: calc.taxable,
//       taxAmount: calc.taxAmount,
//       cgstRate: calc.cgstRate,
//       sgstRate: calc.sgstRate,
//       igstRate: calc.igstRate,
//       cgstAmount: calc.cgstAmount,
//       sgstAmount: calc.sgstAmount,
//       igstAmount: calc.igstAmount,
//       amount: calc.taxable,
//       total: calc.total,
//       discountAmount: calc.discountAmount,
//     } as InvoiceItemFormValues & { discountAmount?: number };
//   });

//   const filled = items.filter(
//     (it) => (it.itemName || it.productName || "").trim().length > 0,
//   );

//   let taxable = 0;
//   let discount = 0;
//   let cgst = 0;
//   let sgst = 0;
//   let igst = 0;
//   let cess = 0;
//   let qty = 0;
//   let grand = 0;

//   for (const it of filled) {
//     taxable += num(it.taxableAmount);
//     discount += num((it as { discountAmount?: number }).discountAmount);
//     cgst += num(it.cgstAmount);
//     sgst += num(it.sgstAmount);
//     igst += num(it.igstAmount);
//     qty += num(it.quantity);
//     grand += num(it.total);
//   }

//   // Backend: grandTotal = Number(grandTotal.toFixed(2)); roundOffAmount = 0
//   const roundOff = 0;
//   const grandTotal = Number(grand.toFixed(2));
//   const taxableRounded = Number(taxable.toFixed(2));
//   const cgstRounded = Number(cgst.toFixed(2));
//   const sgstRounded = Number(sgst.toFixed(2));
//   const igstRounded = Number(igst.toFixed(2));
//   const discountRounded = Number(discount.toFixed(2));

//   const rawTds = Array.isArray(values.tdsEntries) ? values.tdsEntries : [];
//   let totalTdsRate = 0;
//   const tdsEntries = rawTds.map((t) => {
//     const section = String(t?.section || "").trim();
//     const rate = Math.min(100, Math.max(0, Number(t?.rate) || 0));
//     if (section && section !== "OTHER" && rate > 0) {
//       totalTdsRate += rate;
//     }
//     const amount =
//       section && section !== "OTHER" && rate > 0
//         ? Number((taxableRounded * (rate / 100)).toFixed(2))
//         : 0;
//     return { section: section || "", rate, amount };
//   });

//   totalTdsRate = Number(totalTdsRate.toFixed(2));
//   const tdsAmount = Number(
//     (taxableRounded * (totalTdsRate / 100)).toFixed(2),
//   );
//   const netPayableAmount = Number(
//     Math.max(0, grandTotal - tdsAmount).toFixed(2),
//   );

//   const displayItems = items.map((it) => ({
//     ...it,
//     taxableAmount: Number(num(it.taxableAmount).toFixed(2)),
//     taxAmount: Number(num(it.taxAmount).toFixed(2)),
//     cgstAmount: Number(num(it.cgstAmount).toFixed(2)),
//     sgstAmount: Number(num(it.sgstAmount).toFixed(2)),
//     igstAmount: Number(num(it.igstAmount).toFixed(2)),
//     amount: Number(num(it.amount).toFixed(2)),
//     total: Number(num(it.total).toFixed(2)),
//     discountAmount: Number(
//       num((it as { discountAmount?: number }).discountAmount).toFixed(2),
//     ),
//   }));

//   return {
//     ...values,
//     items: displayItems,
//     totalItems: filled.length,
//     totalQuantity: Number(qty.toFixed(3)),
//     taxableAmount: taxableRounded,
//     discountAmount: discountRounded,
//     cgstAmount: cgstRounded,
//     sgstAmount: sgstRounded,
//     igstAmount: igstRounded,
//     cessAmount: Number(cess.toFixed(2)),
//     roundOffAmount: roundOff,
//     grandTotal,
//     tdsEntries,
//     tdsAmount,
//     netPayableAmount,
//   };
// }


// export function sanitizeCreatePayload(
//   values: InvoiceFormValues,
// ): import("../types/invoice.types").InvoiceCreatePayload {
//   /**
//    * Strict whitelist aligned with backend:
//    * - CreateSalesInvoiceDraftRequest (draft)
//    * - saveInvoice(payload) + calculateInvoice + bulkCreate (issued)
//    * - SalesInvoiceTds { section, rate, amount }
//    * Never send UI-only / non-existent Prisma fields.
//    */
//   const taxType = (values.taxType || "INTRA_STATE") as TaxType;
//   const recomputed = applyTotalsToValues(
//     { ...values, taxType } as InvoiceFormValues,
//     undefined,
//   );

//   const statusUpper = String(
//     values.invoiceStatus || "DRAFT",
//   ).toUpperCase();
//   const isDraft = statusUpper === "DRAFT";

//   // Match backend calculateInvoice: use recomputed totals (already toFixed(2))
//   const rTaxable = num(recomputed.taxableAmount);
//   const rCgst = num(recomputed.cgstAmount);
//   const rSgst = num(recomputed.sgstAmount);
//   const rIgst = num(recomputed.igstAmount);
//   const rCess = num(recomputed.cessAmount);
//   const rRound = 0; // backend calculator always uses 0
//   const grand = num(recomputed.grandTotal);

//   // TDS — backend: taxableAmount * (rate/100) then toFixed(2)
//   const tdsEntries = (Array.isArray(recomputed.tdsEntries) ? recomputed.tdsEntries : [])
//     .map((t) => {
//       const section = String(t?.section || "").trim();
//       const rate = Number(t?.rate);
//       if (!section || section === "OTHER") return null;
//       if (!Number.isFinite(rate) || rate <= 0 || rate > 100) return null;
//       const amount = Number((rTaxable * (rate / 100)).toFixed(2));
//       return { section, rate, amount };
//     })
//     .filter((t): t is { section: string; rate: number; amount: number } => t != null);

//   const tdsAmount = Number(
//     (tdsEntries.reduce((s, t) => s + t.amount, 0)).toFixed(2),
//   );
//   const netPayable = Math.max(0, Number((grand - tdsAmount).toFixed(2)));

//   const paid = Math.min(Math.max(num(values.paidAmount), 0), netPayable);
//   const pending = Math.max(Math.round((netPayable - paid) * 100) / 100, 0);

//   // Soft defaults for partial draft saves
//   const draftPhone =
//     String(values.buyerPhone || "").trim() || (isDraft ? "0000000000" : "");
//   const draftName =
//     String(values.buyerName || "").trim() || (isDraft ? "Draft customer" : "");
//   const draftAddr =
//     String(values.billingAddressLine1 || "").trim() || (isDraft ? "—" : "");
//   const draftCity =
//     String(values.billingCity || "").trim() || (isDraft ? "—" : "");
//   const draftPin =
//     String(values.billingPincode || "").trim() || (isDraft ? "000000" : "");
//   const draftState =
//     String(values.billingState || "").trim() || (isDraft ? "—" : "");
//   const draftCountry =
//     String(values.billingCountry || "").trim() || "India";
//   const draftPos =
//     String(values.placeOfSupply || "").trim() ||
//     (isDraft ? draftState || "—" : "");

//   const lineItems = (recomputed.items || values.items || []).filter((it) => {
//     const name = (it.itemName || it.productName || "").trim();
//     const pid = String(it.itemId || it.productId || "").trim();
//     return !!name && (!!pid || isDraft);
//   });

//   // Items — only fields backend bulkCreate + calculator accept
//   const items = lineItems.map((it, index) => {
//     const qty = num(it.quantity);
//     const unitPrice = num(it.rate ?? it.price);
//     const discVal = num(it.discountValue ?? it.discount);
//     const discType = String(it.discountType || "PERCENTAGE").toUpperCase();
//     const gstRate = num(it.taxRate ?? it.gstRate);
//     const calc = calcLine(
//       {
//         quantity: qty,
//         rate: unitPrice,
//         price: unitPrice,
//         discountValue: discVal,
//         discount: discVal,
//         discountType: discType,
//         taxRate: gstRate,
//         gstRate,
//       },
//       taxType,
//     );
//     const classification =
//       String(it.classification || "GOODS").toUpperCase() === "SERVICES"
//         ? "SERVICES"
//         : "GOODS";
//     const hsnRaw =
//       (it as { hsnSacCode?: string; hsnSac?: string }).hsnSacCode ||
//       (it as { hsnSac?: string }).hsnSac ||
//       "";
//     const hsn =
//       sanitizePlainText(hsnRaw, 12).replace(/[^0-9A-Za-z]/g, "") || "NA";

//     return {
//       lineNumber: index + 1,
//       productId: String(it.productId || it.itemId || "").trim() || undefined,
//       itemCode: sanitizePlainText(it.itemCode, 50) || "NA",
//       itemName: sanitizePlainText(it.itemName || it.productName || "", 200),
//       description: (() => {
//         const d = sanitizePlainText(it.description, 500);
//         return d || undefined;
//       })(),
//       hsnSacCode: hsn,
//       classification,
//       unit: sanitizePlainText(it.unit, 20) || "PCS",
//       quantity: qty,
//       freeQuantity: 0,
//       unitPrice,
//       sellingPrice: unitPrice,
//       discountType: discType === "FIXED" ? "FIXED" : "PERCENTAGE",
//       discountValue: discVal,
//       discountAmount: calc.discountAmount,
//       taxableAmount: calc.taxable,
//       gstRate,
//       cgstRate: calc.cgstRate,
//       cgstAmount: calc.cgstAmount,
//       sgstRate: calc.sgstRate,
//       sgstAmount: calc.sgstAmount,
//       igstRate: calc.igstRate,
//       igstAmount: calc.igstAmount,
//       cessRate: 0,
//       cessAmount: 0,
//       lineTotal: calc.total,
//     };
//   });

//   const emptyTotals = isDraft && items.length === 0;

//   // Whitelist invoice body — matches CreateSalesInvoiceDraftRequest + saveInvoice reads
//   const payload: Record<string, unknown> = {
//     // Used only by frontend API client to pick /drafts vs /  (backend ignores)
//     invoiceStatus: isDraft ? "DRAFT" : "ISSUED",
//     invoiceType: values.invoiceType || "B2B",
//     invoiceDate:
//       toIsoDateTime(values.invoiceDate as string) ||
//       (isDraft
//         ? new Date().toISOString()
//         : (values.invoiceDate as string) || new Date().toISOString()),
//     invoiceSource: "MANUAL",

//     // Seller snapshot
//     sellerLegalName: values.sellerLegalName || null,
//     sellerTradeName: values.sellerTradeName || null,
//     sellerGSTIN: values.sellerGSTIN || null,
//     sellerPAN: values.sellerPAN || null,
//     sellerPhone: values.sellerPhone || null,
//     sellerEmail: values.sellerEmail || null,
//     sellerAddressLine1: values.sellerAddressLine1 || null,
//     sellerAddressLine2: values.sellerAddressLine2 || null,
//     sellerCity: values.sellerCity || null,
//     sellerState: values.sellerState || null,
//     sellerStateCode: values.sellerStateCode || null,
//     sellerPincode: values.sellerPincode || null,
//     sellerCountry: values.sellerCountry || "India",

//     // Buyer
//     customerId: values.customerId || null,
//     buyerName: draftName || values.buyerName,
//     buyerCompanyName: values.buyerCompanyName || null,
//     buyerGSTIN: values.buyerGSTIN || null,
//     buyerPAN: values.buyerPAN || null,
//     buyerPhone: draftPhone || values.buyerPhone,
//     buyerEmail: values.buyerEmail || null,
//     buyerType: (() => {
//       const t = String(values.buyerType || "").trim().toUpperCase();
//       if (t === "REGISTERED" || t === "UNREGISTERED" || t === "EXPORT") return t;
//       const gstin = String(values.buyerGSTIN || "").trim();
//       return gstin ? "REGISTERED" : "UNREGISTERED";
//     })(),

//     // Billing
//     billingAddressLine1: draftAddr || values.billingAddressLine1,
//     billingAddressLine2: values.billingAddressLine2 || null,
//     billingCity: draftCity || values.billingCity,
//     billingState: draftState || values.billingState,
//     billingStateCode: values.billingStateCode || null,
//     billingPincode: draftPin || values.billingPincode,
//     billingCountry: draftCountry,

//     // Shipping (mirror billing if empty)
//     shippingAddressLine1:
//       values.shippingAddressLine1 || values.billingAddressLine1 || null,
//     shippingAddressLine2:
//       values.shippingAddressLine2 || values.billingAddressLine2 || null,
//     shippingCity: values.shippingCity || values.billingCity || null,
//     shippingState: values.shippingState || values.billingState || null,
//     shippingStateCode:
//       values.shippingStateCode || values.billingStateCode || null,
//     shippingPincode: values.shippingPincode || values.billingPincode || null,
//     shippingCountry:
//       values.shippingCountry || values.billingCountry || "India",

//     placeOfSupply: draftPos || values.placeOfSupply,
//     placeOfSupplyCode: values.placeOfSupplyCode || null,
//     taxType: taxType,
//     reverseCharge: values.reverseCharge ?? false,
//     isExport: values.isExport ?? false,
//     isSEZ: values.isSEZ ?? false,
//     currency: "INR",
//     exchangeRate: num(values.exchangeRate) || 1,

//     // Totals (frontend summary — backend recalculates on ISSUED)
//     totalItems: emptyTotals ? 0 : items.length,
//     totalQuantity: emptyTotals ? 0 : num(recomputed.totalQuantity),
//     taxableAmount: emptyTotals ? 0 : rTaxable,
//     discountAmount: emptyTotals ? 0 : num(recomputed.discountAmount),
//     cgstAmount: emptyTotals ? 0 : rCgst,
//     sgstAmount: emptyTotals ? 0 : rSgst,
//     igstAmount: emptyTotals ? 0 : rIgst,
//     cessAmount: emptyTotals ? 0 : rCess,
//     roundOffAmount: emptyTotals ? 0 : rRound,
//     grandTotal: emptyTotals ? 0 : grand,
//     tdsAmount: emptyTotals ? 0 : tdsAmount,
//     netPayableAmount: emptyTotals ? 0 : netPayable,

//     paidAmount: paid,
//     pendingAmount: pending,

//     notes: (() => {
//       const n = sanitizePlainText(values.notes, 500);
//       return n || null;
//     })(),
//     termsAndConditions: (() => {
//       const t = String(values.termsAndConditions || "").trim();
//       if (t) return t;
//       return isDraft ? "—" : "";
//     })(),

//     items,
//   };

//   // Payment fields used by saveInvoice → recordPayment (not Prisma invoice columns)
//   if (paid > 0) {
//     payload.paymentMethod = normalizePaymentMethod(values.paymentMethod);
//     payload.paymentDate =
//       toIsoDateTime(values.paymentDate as string | null) || null;
//     // Backend field name is transactionReference
//     const tx = String(values.transactionId || "").trim();
//     if (tx) payload.transactionReference = tx;
//   }

//   // ISSUED only: tdsEntries for calculateInvoice + validateCalculatedInvoice
//   // DRAFT: omit — Prisma createDraft spreads body and rejects relation arrays
//   if (!isDraft) {
//     payload.tdsEntries = tdsEntries;
//   }

//   return payload as unknown as import("../types/invoice.types").InvoiceCreatePayload;
// }

// export function sanitizeUpdatePayload(values: InvoiceFormValues) {
//   return sanitizeCreatePayload(values);
// }


// function toNum(v: unknown, fallback = 0) {
//   const n = Number(v);
//   return Number.isFinite(n) ? n : fallback;
// }

// /** Strip HTML tags, scripts, event handlers, and control chars from free-text fields */
// export function sanitizePlainText(raw: unknown, maxLen = 1000): string {
//   if (raw == null) return "";
//   let s = String(raw);
//   s = s.replace(/<[^>]*>/g, " ");
//   s = s.replace(/&lt;/gi, " ").replace(/&gt;/gi, " ").replace(/&quot;/gi, '"');
//   s = s.replace(/javascript\s*:/gi, "");
//   s = s.replace(/vbscript\s*:/gi, "");
//   s = s.replace(/data\s*:\s*text\/html/gi, "");
//   s = s.replace(/on\w+\s*=/gi, "");
//   s = s.replace(/https?:\/\/[^\s]+/gi, "");
//   s = s.replace(/www\.[^\s]+/gi, "");
//   s = s.replace(/ftp:\/\/[^\s]+/gi, "");
//   s = s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
//   s = s.replace(/\s+/g, " ").trim();
//   if (maxLen > 0 && s.length > maxLen) s = s.slice(0, maxLen);
//   return s;
// }

// export function getUnitPrice(item: {
//   price?: number | null;
//   rate?: number | null;
//   sellingPrice?: number | null;
// }) {
//   if (item.sellingPrice != null && item.sellingPrice !== undefined) return toNum(item.sellingPrice);
//   if (item.price != null && item.price !== undefined) return toNum(item.price);
//   return toNum(item.rate);
// }

// export interface LineCalcResult {
//   gross: number;
//   discountAmount: number;
//   taxable: number;
//   taxAmount: number;
//   cgstRate: number;
//   cgstAmount: number;
//   sgstRate: number;
//   sgstAmount: number;
//   igstRate: number;
//   igstAmount: number;
//   total: number;
// }

// /**
//  * Real-time line calculation for invoice items.
//  */
// export function calcLine(
//   item: {
//     quantity?: number | null;
//     price?: number | null;
//     rate?: number | null;
//     unitPrice?: number | null;
//     discount?: number | null;
//     discountValue?: number | null;
//     discountType?: string | null;
//     discountAmount?: number | null;
//     taxRate?: number | null;
//     gstRate?: number | null;
//     cessRate?: number | null;
//   },
//   taxType: TaxType = "INTRA_STATE",
// ): LineCalcResult {
//   const qty = toNum(item.quantity);
//   // Backend uses unitPrice
//   const unitPrice = toNum(item.unitPrice ?? item.rate ?? item.price);
//   const gstRate = toNum(item.taxRate ?? item.gstRate);
//   const cessRate = toNum(item.cessRate);

//   const grossAmount = qty * unitPrice;

//   // Backend: discountAmount is FIXED amount
//   const dtype = String(item.discountType || "PERCENTAGE").toUpperCase();
//   let discountAmount = toNum(item.discountAmount);
//   if (!discountAmount) {
//     const discVal = toNum(item.discountValue ?? item.discount);
//     if (dtype === "FIXED" || dtype === "fixed") {
//       discountAmount = Math.min(discVal, grossAmount);
//     } else {
//       discountAmount = (grossAmount * discVal) / 100;
//     }
//   }

//   const taxable = grossAmount - discountAmount;

//   const isInter = taxType === "INTER_STATE";
//   let cgst = 0;
//   let sgst = 0;
//   let igst = 0;

//   if (isInter) {
//     igst = taxable * (gstRate / 100);
//   } else {
//     cgst = taxable * ((gstRate / 2) / 100);
//     sgst = taxable * ((gstRate / 2) / 100);
//   }

//   const cess = taxable * (cessRate / 100);
//   const lineTotal = taxable + cgst + sgst + igst + cess;

//   return {
//     gross: grossAmount,
//     discountAmount,
//     taxable,
//     taxAmount: cgst + sgst + igst,
//     cgstRate: isInter ? 0 : gstRate / 2,
//     cgstAmount: cgst,
//     sgstRate: isInter ? 0 : gstRate / 2,
//     sgstAmount: sgst,
//     igstRate: isInter ? gstRate : 0,
//     igstAmount: igst,
//     total: lineTotal,
//   };
// }

// export function invoiceDateRange(
//   period: string,
// ): { fromDate?: string; toDate?: string } {
//   if (period === "all") return {};
//   const now = new Date();
//   const fmt = (d: Date) => d.toISOString().split("T")[0];
//   switch (period) {
//     case "today":
//       return { fromDate: fmt(now), toDate: fmt(now) };
//     case "7d": {
//       const from = new Date(now);
//       from.setDate(now.getDate() - 6);
//       return { fromDate: fmt(from), toDate: fmt(now) };
//     }
//     case "30d": {
//       const from = new Date(now);
//       from.setDate(now.getDate() - 29);
//       return { fromDate: fmt(from), toDate: fmt(now) };
//     }
//     case "month":
//       return {
//         fromDate: fmt(new Date(now.getFullYear(), now.getMonth(), 1)),
//         toDate: fmt(now),
//       };
//     case "year":
//       return {
//         fromDate: fmt(new Date(now.getFullYear(), 0, 1)),
//         toDate: fmt(now),
//       };
//     default:
//       return {};
//   }
// }
import type { Invoice } from "../types/invoice.types";
import type { InvoiceFormValues, InvoiceItemFormValues } from "../types/invoice-form.types";
import type { TaxType } from "../types/invoice.types";
import { amountInWords as sharedAmountInWords } from "@/modules/sales/shared/utils/amount-in-words";


/** Ensure API gets full ISO datetime (date-only inputs → start/end of day) */
export function toIsoDateTime(
  value: string | null | undefined,
  endOfDay = false,
): string | null {
  if (!value) return null;
  const raw = String(value).trim();
  if (!raw) return null;

  if (/T\d{2}:\d{2}/.test(raw)) {
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, day] = raw.split("-").map(Number);
    const d = endOfDay
      ? new Date(y, m - 1, day, 23, 59, 59, 999)
      : new Date(y, m - 1, day, 0, 0, 0, 0);
    return d.toISOString();
  }

  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function formatINR(value: number) {
  return `${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function amountInWords(amount: number): string {
  try {
    const n = Number(amount);
    if (!Number.isFinite(n)) return "";
    return sharedAmountInWords(n) || "";
  } catch {
    return "";
  }
}

function num(v: unknown) {
  return Number(v) || 0;
}

/**
 * Single source of truth for a line's unit price.
 * API returns `unitPrice`; the form keeps `rate` + `price` in sync.
 * Picks the first value > 0 so a stale 0 in one field never wins.
 * (Catalog sellingPrice / serviceCharge are already resolved into `rate`
 * by map-api-item-to-selected / resolveCatalogPrice before they get here.)
 */
function pickUnitPrice(it: {
  unitPrice?: unknown;
  rate?: unknown;
  price?: unknown;
}): number {
  for (const v of [it.unitPrice, it.rate, it.price]) {
    const n = Number(v);
    if (Number.isFinite(n) && n > 0) return n;
  }
  return 0;
}


export { resolveInventoryFields } from "@/modules/sales/shared/utils/resolve-inventory-fields";
export type { InventoryFields } from "@/modules/sales/shared/utils/resolve-inventory-fields";

export function normalizePaymentMethod(raw: unknown): string {
  const s = String(raw || "CASH").trim().toUpperCase().replace(/\s+/g, "_");
  const map: Record<string, string> = {
    CASH: "CASH",
    UPI: "UPI",
    CARD: "CARD",
    NET_BANKING: "NET_BANKING",
    NETBANKING: "NET_BANKING",
    BANK_TRANSFER: "NET_BANKING",
    BANKTRANSFER: "NET_BANKING",
    CHEQUE: "CASH",
    OTHER: "CASH",
  };
  return map[s] || "CASH";
}

export function sanitizeBusinessLogo(raw: unknown): string | null {
  if (raw == null) return null;
  const s = String(raw).trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) {
    if (s.length > 2000) return null;
    if (/[<>"']/.test(s)) return null;
    return s.slice(0, 2000);
  }
  if (!/^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(s)) {
    return null;
  }
  if (s.length > 500_000) return null;
  return s;
}

export function resolveTaxType(
  sellerStateCode?: string | null,
  placeOfSupplyCode?: string | null,
): TaxType {
  if (!sellerStateCode || !placeOfSupplyCode) return "INTRA_STATE";
  return String(sellerStateCode) === String(placeOfSupplyCode)
    ? "INTRA_STATE"
    : "INTER_STATE";
}

export function resolveFinancialYear(dateStr?: string | null) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  // Indian FY Apr–Mar — full years (backend expects e.g. 2026-2027)
  return m >= 4 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
}

export function emptyLineItem(): InvoiceItemFormValues {
  return {
    itemId: null,
    itemName: "",
    productName: "",
    description: "",
    hsnSacCode: "",
    quantity: 1,
    unit: "PCS",
    rate: 0,
    price: 0,
    discountType: "PERCENTAGE",
    discountValue: 0,
    discount: 0,
    taxRate: 18,
    taxAmount: 0,
    cgstRate: 9,
    cgstAmount: 0,
    sgstRate: 9,
    sgstAmount: 0,
    igstRate: 0,
    igstAmount: 0,
    amount: 0,
    total: 0,
    stockAvailable: null,
    batchNumber: null,
    batchId: null,
    freeQuantity: null,
    variantId: null,
  };
}

export function getDefaultInvoiceValues(): InvoiceFormValues {
  return {
    invoiceType: "B2B",
    invoiceDate: new Date().toISOString().slice(0, 10),
    financialYear: resolveFinancialYear(new Date().toISOString()),
    customerId: null,
    buyerName: "",
    buyerCompanyName: "",
    buyerPhone: "",
    buyerEmail: null,
    buyerGSTIN: "",
    buyerPAN: "",
    buyerType: "REGISTERED",
    billingAddressLine1: "",
    billingAddressLine2: "",
    billingCity: "",
    billingState: "",
    billingStateCode: "",
    billingPincode: "",
    billingCountry: "India",
    placeOfSupply: "",
    placeOfSupplyCode: "",
    taxType: "INTRA_STATE",
    reverseCharge: false,
    isExport: false,
    isSEZ: false,
    currency: "INR",
    exchangeRate: 1,
    items: [emptyLineItem()],
    totalItems: 0,
    totalQuantity: 0,
    taxableAmount: 0,
    discountAmount: 0,
    cgstAmount: 0,
    sgstAmount: 0,
    igstAmount: 0,
    cessAmount: 0,
    roundOffAmount: 0,
    roundOffEnabled: false,
    grandTotal: 0,
    tdsEntries: [],
    tdsAmount: 0,
    netPayableAmount: 0,
    paymentStatus: "PENDING",
    paymentMethod: "CASH",
    paidAmount: 0,
    pendingAmount: 0,
    paymentDate: null,
    transactionId: null,
    receivedAccount: "",
    notes: "",
    termsAndConditions: "",
    invoiceStatus: "DRAFT",
  };
}

/** Map session business → seller fields */
export function getSessionFormDefaults(
  session: unknown,
): Partial<InvoiceFormValues> {
  const s = (session ?? {}) as {
    business?: Record<string, unknown> | null;
    user?: Record<string, unknown> | null;
  };
  const b = (s.business || {}) as Record<string, unknown>;
  return {
    sellerTradeName: String(b.name || b.tradeName || ""),
    sellerLegalName: String(b.legalName || b.name || ""),
    sellerGSTIN: String(b.gstin || b.GSTIN || ""),
    sellerPAN: String(b.pan || b.PAN || ""),
    sellerPhone: String(b.phone || ""),
    sellerEmail: (b.email as string) || null,
    sellerAddressLine1: String(b.addressLine1 || b.address || ""),
    sellerAddressLine2: String(b.addressLine2 || ""),
    sellerCity: String(b.city || ""),
    sellerState: String(b.state || ""),
    sellerStateCode: String(b.stateCode || ""),
    sellerPincode: String(b.pincode || ""),
    sellerCountry: String(b.country || "India"),
    businessLogo: sanitizeBusinessLogo(b.logo ?? b.businessLogo ?? b.logoUrl ?? null),
  };
}

export function mapInvoiceToFormValues(
  inv: Invoice,
): InvoiceFormValues {
  return {
    ...getDefaultInvoiceValues(),
    invoiceType: inv.invoiceType || "B2B",
    invoiceDate: inv.invoiceDate?.slice(0, 10) || "",
    financialYear: inv.financialYear || resolveFinancialYear(inv.invoiceDate),
    customerId: (inv as { customerId?: string | null }).customerId || null,
    buyerName: inv.buyerName || "",
    buyerCompanyName: inv.buyerCompanyName || "",
    buyerPhone: inv.buyerPhone || "",
    buyerEmail: inv.buyerEmail || null,
    buyerGSTIN: inv.buyerGSTIN || "",
    buyerPAN: inv.buyerPAN || "",
    buyerType: inv.buyerType || "REGISTERED",
    billingAddressLine1: inv.billingAddressLine1 || "",
    billingAddressLine2: inv.billingAddressLine2 || "",
    billingCity: inv.billingCity || "",
    billingState: inv.billingState || "",
    billingStateCode: inv.billingStateCode || "",
    billingPincode: inv.billingPincode || "",
    billingCountry: inv.billingCountry || "India",
    shippingAddressLine1: inv.shippingAddressLine1 || "",
    shippingAddressLine2: inv.shippingAddressLine2 || "",
    shippingCity: inv.shippingCity || "",
    shippingState: inv.shippingState || "",
    shippingStateCode: inv.shippingStateCode || "",
    shippingPincode: inv.shippingPincode || "",
    shippingCountry: inv.shippingCountry || "",
    placeOfSupply: inv.placeOfSupply || "",
    placeOfSupplyCode: inv.placeOfSupplyCode || "",
    taxType: inv.taxType || "INTRA_STATE",
    reverseCharge: inv.reverseCharge ?? false,
    isExport: inv.isExport ?? false,
    isSEZ: inv.isSEZ ?? false,
    currency: inv.currency || "INR",
    exchangeRate: num(inv.exchangeRate) || 1,
    items: (inv.items || []).map((it) => {
const raw = it as unknown as Record<string, unknown>;      const batchNumber = String(raw.batchNumber ?? raw.batchNo ?? "").trim();
      const batchId = String(raw.batchId ?? "").trim();
      const variantId = String(raw.variantId ?? "").trim();
      const freeQtyRaw = raw.freeQuantity ?? raw.freeQty;
      const freeQuantity =
        freeQtyRaw != null && freeQtyRaw !== "" ? num(freeQtyRaw) : undefined;

      return {
        id: it.id,
        itemId: it.itemId,
        productId: it.productId || "",
        itemName: it.itemName || it.productName || "",
        productName: it.productName || it.itemName || "",
        itemCode: it.itemCode || "",
        classification: it.classification || "GOODS",
        quantity: num(it.quantity),
        rate: pickUnitPrice(it),
        price: pickUnitPrice(it),
        discountType: it.discountType || "PERCENTAGE",
        discountValue: num(it.discountValue ?? it.discount),
        discount: num(it.discount ?? it.discountValue),
        taxRate: num(it.taxRate ?? it.gstRate),
        gstRate: num(it.gstRate ?? it.taxRate),
        taxAmount: num(it.taxAmount),
        total: num(it.total ?? it.lineTotal ?? it.amount),
        amount: num(it.amount ?? it.taxableAmount ?? it.total),
        unit: it.unit || "",
        hsnSacCode:
          (it as { hsnSacCode?: string; hsnSac?: string }).hsnSacCode ||
          (it as { hsnSac?: string }).hsnSac ||
          "",
        description: it.description || "",
        cgstAmount: num(it.cgstAmount),
        sgstAmount: num(it.sgstAmount),
        igstAmount: num(it.igstAmount),
        // Optional — only keep when present
        ...(batchNumber ? { batchNumber } : {}),
        ...(batchId ? { batchId } : {}),
        ...(variantId ? { variantId } : {}),
        ...(freeQuantity != null && freeQuantity > 0
          ? { freeQuantity }
          : {}),
      };
    }),
    taxableAmount: num(inv.taxableAmount),
    discountAmount: num(inv.discountAmount),
    cgstAmount: num(inv.cgstAmount),
    sgstAmount: num(inv.sgstAmount),
    igstAmount: num(inv.igstAmount),
    cessAmount: num(inv.cessAmount),
    roundOffAmount: num(inv.roundOffAmount),
    roundOffEnabled: num(inv.roundOffAmount) !== 0,
    grandTotal: num(inv.grandTotal),
    tdsEntries: Array.isArray((inv as { tdsEntries?: unknown }).tdsEntries)
      ? ((inv as { tdsEntries: { section?: string; rate?: number; amount?: number }[] }).tdsEntries || []).map((t) => ({
          section: String(t.section || "").trim(),
          rate: num(t.rate),
          amount: num(t.amount),
        }))
      : [],
    tdsAmount: num((inv as { tdsAmount?: number }).tdsAmount),
    netPayableAmount: num((inv as { netPayableAmount?: number }).netPayableAmount) ||
      Math.max(0, num(inv.grandTotal) - num((inv as { tdsAmount?: number }).tdsAmount)),
    paymentStatus: inv.paymentStatus || "PENDING",
    paymentMethod: normalizePaymentMethod(inv.paymentMethod),
    paidAmount: num(inv.paidAmount),
    pendingAmount: num(inv.pendingAmount),
    paymentDate: inv.paymentDate ? String(inv.paymentDate).slice(0, 10) : null,
    transactionId: inv.transactionId || null,
    receivedAccount: inv.receivedAccount || "",
    notes: inv.notes || "",
    termsAndConditions: inv.termsAndConditions || "",
    invoiceStatus: inv.invoiceStatus || "DRAFT",
    sellerTradeName: inv.sellerTradeName || "",
    sellerLegalName: inv.sellerLegalName || "",
    sellerGSTIN: inv.sellerGSTIN || "",
    sellerPAN: inv.sellerPAN || "",
    sellerPhone: inv.sellerPhone || "",
    sellerEmail: inv.sellerEmail || null,
    sellerAddressLine1: inv.sellerAddressLine1 || "",
    sellerAddressLine2: inv.sellerAddressLine2 || "",
    sellerCity: inv.sellerCity || "",
    sellerState: inv.sellerState || "",
    sellerStateCode: inv.sellerStateCode || "",
    sellerPincode: inv.sellerPincode || "",
    sellerCountry: inv.sellerCountry || "India",
    businessLogo: (inv as { businessLogo?: string | null }).businessLogo || null,
  };
}

function lineTotals(item: InvoiceItemFormValues, taxType: TaxType) {
  const qty = num(item.quantity);
  const rate = num(item.rate ?? item.price);
  const discVal = num(item.discountValue ?? item.discount);
  const dtype = item.discountType || "PERCENTAGE";
  let taxable = qty * rate;
  if (dtype === "PERCENTAGE") taxable -= (taxable * discVal) / 100;
  else taxable -= discVal;
  taxable = Math.max(0, taxable);
  taxable = Math.round((taxable + Number.EPSILON) * 100) / 100;
  const taxRate = num(item.taxRate ?? item.gstRate);
  const tax = Math.round(((taxable * taxRate) / 100 + Number.EPSILON) * 100) / 100;
  const isInter = taxType === "INTER_STATE";
  const half = Math.round((tax / 2 + Number.EPSILON) * 100) / 100;
  const otherHalf = Math.round((tax - half + Number.EPSILON) * 100) / 100;
  return {
    ...item,
    taxableAmount: taxable,
    taxAmount: tax,
    cgstRate: isInter ? 0 : taxRate / 2,
    sgstRate: isInter ? 0 : taxRate / 2,
    igstRate: isInter ? taxRate : 0,
    cgstAmount: isInter ? 0 : half,
    sgstAmount: isInter ? 0 : otherHalf,
    igstAmount: isInter ? tax : 0,
    amount: taxable,
    total: Math.round((taxable + tax + Number.EPSILON) * 100) / 100,
  };
}

/**
 * Recalculate line + invoice totals from current form values.
 * @param roundOffEnabled when true, auto nearest-rupee round-off;
 *   when false, force 0; when undefined, keep existing roundOffAmount.
 */
export function applyTotalsToValues(
  values: InvoiceFormValues,
  _roundOffEnabledArg?: boolean,
): InvoiceFormValues {
  // MIRRORS backend calculateInvoice (invoiceCalculator.ts):
  //  - per line: unrounded math (taxable = qty*unitPrice - discountAmount,
  //    cgst = taxable*((gst/2)/100), ...)
  //  - header totals = sum of UNROUNDED line values, then toFixed(2)
  //  - grandTotal = Math.round(sum)  (always a whole rupee)
  //  - TDS = unrounded taxable sum * rate/100, toFixed(2)
  // The round-off argument is ignored: the backend always rounds.
  void _roundOffEnabledArg;
  const taxType = (values.taxType || "INTRA_STATE") as TaxType;

  const rawLines: LineCalcResult["raw"][] = [];
  const items = (values.items || []).map((it) => {
    const normalized = {
      ...it,
      unitPrice: pickUnitPrice(it),
      rate: pickUnitPrice(it),
      price: pickUnitPrice(it),
      taxRate: num(it.taxRate ?? it.gstRate),
      gstRate: num(it.gstRate ?? it.taxRate),
      discountValue: num(it.discountValue ?? it.discount),
      discount: num(it.discount ?? it.discountValue),
    };
    const calc = calcLine(normalized, taxType);
    rawLines.push(calc.raw);
    return {
      ...normalized,
      taxableAmount: calc.taxable,
      taxAmount: calc.taxAmount,
      cgstRate: calc.cgstRate,
      sgstRate: calc.sgstRate,
      igstRate: calc.igstRate,
      cgstAmount: calc.cgstAmount,
      sgstAmount: calc.sgstAmount,
      igstAmount: calc.igstAmount,
      cessAmount: calc.cessAmount,
      amount: calc.taxable,
      total: calc.total,
      discountAmount: calc.discountAmount,
    } as InvoiceItemFormValues & { discountAmount?: number; cessAmount?: number };
  });

  const filled = items.filter(
    (it) => (it.itemName || it.productName || "").trim().length > 0,
  );

  let taxable = 0;
  let discount = 0;
  let cgst = 0;
  let sgst = 0;
  let igst = 0;
  let cess = 0;
  let qty = 0;
  let grand = 0;

  items.forEach((it, idx) => {
    if (!(it.itemName || it.productName || "").trim().length) return;
    const r = rawLines[idx];
    taxable += r.taxable;
    discount += r.discount;
    cgst += r.cgst;
    sgst += r.sgst;
    igst += r.igst;
    cess += r.cess;
    qty += num(it.quantity);
    grand += r.total;
  });

  const taxableRounded = Number(taxable.toFixed(2));
  const cgstRounded = Number(cgst.toFixed(2));
  const sgstRounded = Number(sgst.toFixed(2));
  const igstRounded = Number(igst.toFixed(2));
  const discountRounded = Number(discount.toFixed(2));
  const cessRounded = Number(cess.toFixed(2));
  const preRoundGrand = Number(grand.toFixed(2));

  // Backend: grandTotal = Math.round(Number(sum.toFixed(2))).
  // roundOff is the (display) difference so the UI can show it.
  const grandTotal = Math.round(preRoundGrand);
  const roundOff = Number((grandTotal - preRoundGrand).toFixed(2));

  const rawTds = Array.isArray(values.tdsEntries) ? values.tdsEntries : [];
  let totalTdsRate = 0;
  const tdsEntries = rawTds.map((t) => {
    const section = String(t?.section || "").trim();
    const rate = Math.min(100, Math.max(0, Number(t?.rate) || 0));
    if (section && section !== "OTHER" && rate > 0) {
      totalTdsRate += rate;
    }
    const amount =
      section && section !== "OTHER" && rate > 0
        ? Number((taxable * (rate / 100)).toFixed(2))
        : 0;
    return { section: section || "", rate, amount };
  });

  totalTdsRate = Number(totalTdsRate.toFixed(2));
  const tdsAmount = Number(
    (taxable * (totalTdsRate / 100)).toFixed(2),
  );
  const netPayableAmount = Number(
    Math.max(0, grandTotal - tdsAmount).toFixed(2),
  );

  const displayItems = items.map((it) => ({
    ...it,
    taxableAmount: Number(num(it.taxableAmount).toFixed(2)),
    taxAmount: Number(num(it.taxAmount).toFixed(2)),
    cgstAmount: Number(num(it.cgstAmount).toFixed(2)),
    sgstAmount: Number(num(it.sgstAmount).toFixed(2)),
    igstAmount: Number(num(it.igstAmount).toFixed(2)),
    cessAmount: Number(
      num((it as { cessAmount?: number }).cessAmount).toFixed(2),
    ),
    amount: Number(num(it.amount).toFixed(2)),
    total: Number(num(it.total).toFixed(2)),
    discountAmount: Number(
      num((it as { discountAmount?: number }).discountAmount).toFixed(2),
    ),
  }));

  return {
    ...values,
    items: displayItems,
    totalItems: filled.length,
    totalQuantity: Number(qty.toFixed(3)),
    taxableAmount: taxableRounded,
    discountAmount: discountRounded,
    cgstAmount: cgstRounded,
    sgstAmount: sgstRounded,
    igstAmount: igstRounded,
    cessAmount: cessRounded,
    roundOffAmount: roundOff,
    grandTotal,
    tdsEntries,
    tdsAmount,
    netPayableAmount,
  };
}


export function sanitizeCreatePayload(
  values: InvoiceFormValues,
): import("../types/invoice.types").InvoiceCreatePayload {
  /**
   * Strict whitelist aligned with backend:
   * - CreateSalesInvoiceDraftRequest (draft)
   * - saveInvoice(payload) + calculateInvoice + bulkCreate (issued)
   * - SalesInvoiceTds { section, rate, amount }
   * Never send UI-only / non-existent Prisma fields.
   */
  // Backend decides intra/inter by: sellerStateCode === placeOfSupplyCode
  // (using the exact values we send). Mirror that so CGST/SGST/IGST match.
  const sentSellerCode = values.sellerStateCode || null;
  const sentPosCode = values.placeOfSupplyCode || null;
  const taxType = (
    sentSellerCode === sentPosCode ? "INTRA_STATE" : "INTER_STATE"
  ) as TaxType;

  const statusUpper = String(
    values.invoiceStatus || "DRAFT",
  ).toUpperCase();
  const isDraft = statusUpper === "DRAFT";

  // Totals must be computed from EXACTLY the lines that are sent.
  // (ISSUED drops lines without a productId, so they must not count in grandTotal.)
  const sendableValues: InvoiceFormValues = {
    ...values,
    items: (values.items || []).filter((it) => {
      const name = (it.itemName || it.productName || "").trim();
      const pid = String(it.itemId || it.productId || "").trim();
      return !!name && (!!pid || isDraft);
    }),
  };
  const recomputed = applyTotalsToValues(
    { ...sendableValues, taxType } as InvoiceFormValues,
    false, // backend has no round-off
  );

  // Match backend calculateInvoice: use recomputed totals (already toFixed(2))
  const rTaxable = num(recomputed.taxableAmount);
  const rCgst = num(recomputed.cgstAmount);
  const rSgst = num(recomputed.sgstAmount);
  const rIgst = num(recomputed.igstAmount);
  const rCess = num(recomputed.cessAmount);
  // Keep round-off in sync with UI totals (grandTotal already includes it)
  const rRound = Number(num(recomputed.roundOffAmount).toFixed(2));
  const grand = num(recomputed.grandTotal);

  // TDS — backend: taxableAmount * (rate/100) then toFixed(2)
  const tdsEntries = (Array.isArray(recomputed.tdsEntries) ? recomputed.tdsEntries : [])
    .map((t) => {
      const section = String(t?.section || "").trim();
      const rate = Number(t?.rate);
      if (!section || section === "OTHER") return null;
      if (!Number.isFinite(rate) || rate <= 0 || rate > 100) return null;
      // amount already computed backend-style in applyTotalsToValues
      const amount = num(t?.amount);
      return { section, rate, amount };
    })
    .filter((t): t is { section: string; rate: number; amount: number } => t != null);

  // Backend: tdsAmount = taxable * (totalTdsRate/100), toFixed(2)
  const tdsAmount = num(recomputed.tdsAmount);
  const netPayable = Math.max(0, Number((grand - tdsAmount).toFixed(2)));

  const paid = Math.min(Math.max(num(values.paidAmount), 0), netPayable);
  const pending = Math.max(Math.round((netPayable - paid) * 100) / 100, 0);

  // Soft defaults for partial draft saves
  const draftPhone =
    String(values.buyerPhone || "").trim() || (isDraft ? "0000000000" : "");
  const draftName =
    String(values.buyerName || "").trim() || (isDraft ? "Draft customer" : "");
  const draftAddr =
    String(values.billingAddressLine1 || "").trim() || (isDraft ? "—" : "");
  const draftCity =
    String(values.billingCity || "").trim() || (isDraft ? "—" : "");
  const draftPin =
    String(values.billingPincode || "").trim() || (isDraft ? "000000" : "");
  const draftState =
    String(values.billingState || "").trim() || (isDraft ? "—" : "");
  const draftCountry =
    String(values.billingCountry || "").trim() || "India";
  const draftPos =
    String(values.placeOfSupply || "").trim() ||
    (isDraft ? draftState || "—" : "");

  const lineItems = (recomputed.items || values.items || []).filter((it) => {
    const name = (it.itemName || it.productName || "").trim();
    const pid = String(it.itemId || it.productId || "").trim();
    return !!name && (!!pid || isDraft);
  });

  // Items — only fields backend bulkCreate + calculator accept
  const items = lineItems.map((it, index) => {
    const qty = num(it.quantity);
    const unitPrice = pickUnitPrice(it);
    const discVal = num(it.discountValue ?? it.discount);
    const discType = String(it.discountType || "PERCENTAGE").toUpperCase();
    const gstRate = num(it.taxRate ?? it.gstRate);
    const calc = calcLine(
      {
        quantity: qty,
        rate: unitPrice,
        price: unitPrice,
        discountValue: discVal,
        discount: discVal,
        discountType: discType,
        taxRate: gstRate,
        gstRate,
      },
      taxType,
    );
    const classification =
      String(it.classification || "GOODS").toUpperCase() === "SERVICES"
        ? "SERVICES"
        : "GOODS";
    const hsnRaw =
      (it as { hsnSacCode?: string; hsnSac?: string }).hsnSacCode ||
      (it as { hsnSac?: string }).hsnSac ||
      "";
    const hsn =
      sanitizePlainText(hsnRaw, 12).replace(/[^0-9A-Za-z]/g, "") || "NA";

    // Optional inventory fields — only include when present (never send empty/null)
    const raw = it as unknown as Record<string, unknown>;
    const isServiceLine = classification === "SERVICES";
    const batchNumber = isServiceLine ? "" : String(
      raw.batchNumber ?? raw.batchNo ?? "",
    ).trim();
    const batchId = isServiceLine ? "" : String(raw.batchId ?? "").trim();
    const variantId = isServiceLine ? "" : String(raw.variantId ?? "").trim();
    const freeQtyRaw = raw.freeQuantity ?? raw.freeQty;
    const freeQuantity =
      !isServiceLine && freeQtyRaw != null && freeQtyRaw !== ""
        ? num(freeQtyRaw)
        : undefined;

    const line: Record<string, unknown> = {
      lineNumber: index + 1,
      productId: String(it.productId || it.itemId || "").trim() || undefined,
      itemCode: sanitizePlainText(it.itemCode, 50) || "NA",
      itemName: sanitizePlainText(it.itemName || it.productName || "", 200),
      description: (() => {
        const d = sanitizePlainText(it.description, 500);
        return d || undefined;
      })(),
      hsnSacCode: hsn,
      classification,
      unit: sanitizePlainText(it.unit, 20) || "PCS",
      quantity: qty,
      unitPrice,
      discountType: discType === "FIXED" ? "FIXED" : "PERCENTAGE",
      discountValue: discVal,
      discountAmount: calc.discountAmount,
      taxableAmount: calc.taxable,
      gstRate,
      cgstRate: calc.cgstRate,
      cgstAmount: calc.cgstAmount,
      sgstRate: calc.sgstRate,
      sgstAmount: calc.sgstAmount,
      igstRate: calc.igstRate,
      igstAmount: calc.igstAmount,
      cessRate: 0,
      cessAmount: 0,
      lineTotal: calc.total,
    };

    if (batchNumber) line.batchNumber = batchNumber;
    if (batchId) line.batchId = batchId;
    if (variantId) line.variantId = variantId;
    if (freeQuantity != null && freeQuantity > 0) {
      line.freeQuantity = freeQuantity;
    }

    return line;
  });

  const emptyTotals = isDraft && items.length === 0;

  // Whitelist invoice body — matches CreateSalesInvoiceDraftRequest + saveInvoice reads
  const payload: Record<string, unknown> = {
    // Used only by frontend API client to pick /drafts vs /  (backend ignores)
    invoiceStatus: isDraft ? "DRAFT" : "ISSUED",
    invoiceType: values.invoiceType || "B2B",
    invoiceDate:
      toIsoDateTime(values.invoiceDate as string) ||
      (isDraft
        ? new Date().toISOString()
        : (values.invoiceDate as string) || new Date().toISOString()),
    invoiceSource: "MANUAL",

    // Seller snapshot
    sellerLegalName: values.sellerLegalName || null,
    sellerTradeName: values.sellerTradeName || null,
    sellerGSTIN: values.sellerGSTIN || null,
    sellerPAN: values.sellerPAN || null,
    sellerPhone: values.sellerPhone || null,
    sellerEmail: values.sellerEmail || null,
    sellerAddressLine1: values.sellerAddressLine1 || null,
    sellerAddressLine2: values.sellerAddressLine2 || null,
    sellerCity: values.sellerCity || null,
    sellerState: values.sellerState || null,
    sellerStateCode: values.sellerStateCode || null,
    sellerPincode: values.sellerPincode || null,
    sellerCountry: values.sellerCountry || "India",

    // Buyer
    customerId: values.customerId || null,
    buyerName: draftName || values.buyerName,
    buyerCompanyName: values.buyerCompanyName || null,
    buyerGSTIN: values.buyerGSTIN || null,
    buyerPAN: values.buyerPAN || null,
    buyerPhone: draftPhone || values.buyerPhone,
    buyerEmail: values.buyerEmail || null,
    buyerType: (() => {
      const t = String(values.buyerType || "").trim().toUpperCase();
      if (t === "REGISTERED" || t === "UNREGISTERED" || t === "EXPORT") return t;
      const gstin = String(values.buyerGSTIN || "").trim();
      return gstin ? "REGISTERED" : "UNREGISTERED";
    })(),

    // Billing
    billingAddressLine1: draftAddr || values.billingAddressLine1,
    billingAddressLine2: values.billingAddressLine2 || null,
    billingCity: draftCity || values.billingCity,
    billingState: draftState || values.billingState,
    billingStateCode: values.billingStateCode || null,
    billingPincode: draftPin || values.billingPincode,
    billingCountry: draftCountry,

    // Shipping (mirror billing if empty)
    shippingAddressLine1:
      values.shippingAddressLine1 || values.billingAddressLine1 || null,
    shippingAddressLine2:
      values.shippingAddressLine2 || values.billingAddressLine2 || null,
    shippingCity: values.shippingCity || values.billingCity || null,
    shippingState: values.shippingState || values.billingState || null,
    shippingStateCode:
      values.shippingStateCode || values.billingStateCode || null,
    shippingPincode: values.shippingPincode || values.billingPincode || null,
    shippingCountry:
      values.shippingCountry || values.billingCountry || "India",

    placeOfSupply: draftPos || values.placeOfSupply,
    placeOfSupplyCode: values.placeOfSupplyCode || null,
    taxType: taxType,
    reverseCharge: values.reverseCharge ?? false,
    isExport: values.isExport ?? false,
    isSEZ: values.isSEZ ?? false,
    currency: "INR",
    exchangeRate: num(values.exchangeRate) || 1,

    // Totals (frontend summary — backend recalculates on ISSUED)
    totalItems: emptyTotals ? 0 : items.length,
    totalQuantity: emptyTotals ? 0 : num(recomputed.totalQuantity),
    taxableAmount: emptyTotals ? 0 : rTaxable,
    discountAmount: emptyTotals ? 0 : num(recomputed.discountAmount),
    cgstAmount: emptyTotals ? 0 : rCgst,
    sgstAmount: emptyTotals ? 0 : rSgst,
    igstAmount: emptyTotals ? 0 : rIgst,
    cessAmount: emptyTotals ? 0 : rCess,
    roundOffAmount: emptyTotals ? 0 : rRound,
    grandTotal: emptyTotals ? 0 : grand,
    tdsAmount: emptyTotals ? 0 : tdsAmount,
    netPayableAmount: emptyTotals ? 0 : netPayable,

    paidAmount: paid,
    pendingAmount: pending,

    notes: (() => {
      const n = sanitizePlainText(values.notes, 500);
      return n || null;
    })(),
    termsAndConditions: (() => {
      const t = String(values.termsAndConditions || "").trim();
      if (t) return t;
      return isDraft ? "—" : "";
    })(),

    items,
  };

  // Payment fields used by saveInvoice → recordPayment (not Prisma invoice columns)
  if (paid > 0) {
    payload.paymentMethod = normalizePaymentMethod(values.paymentMethod);
    payload.paymentDate =
      toIsoDateTime(values.paymentDate as string | null) || null;
    // Backend field name is transactionReference
    const tx = String(values.transactionId || "").trim();
    if (tx) payload.transactionReference = tx;
  }

  // ISSUED only: tdsEntries for calculateInvoice + validateCalculatedInvoice
  // DRAFT: omit — Prisma createDraft spreads body and rejects relation arrays
  if (!isDraft) {
    payload.tdsEntries = tdsEntries;
  }

  return payload as unknown as import("../types/invoice.types").InvoiceCreatePayload;
}

export function sanitizeUpdatePayload(values: InvoiceFormValues) {
  return sanitizeCreatePayload(values);
}


function toNum(v: unknown, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

/** Round money to 2 decimal places (paise). Avoids floating-point noise. */
function round2(v: number): number {
  return Math.round((toNum(v) + Number.EPSILON) * 100) / 100;
}

/** Strip HTML tags, scripts, event handlers, and control chars from free-text fields */
export function sanitizePlainText(raw: unknown, maxLen = 1000): string {
  if (raw == null) return "";
  let s = String(raw);
  s = s.replace(/<[^>]*>/g, " ");
  s = s.replace(/&lt;/gi, " ").replace(/&gt;/gi, " ").replace(/&quot;/gi, '"');
  s = s.replace(/javascript\s*:/gi, "");
  s = s.replace(/vbscript\s*:/gi, "");
  s = s.replace(/data\s*:\s*text\/html/gi, "");
  s = s.replace(/on\w+\s*=/gi, "");
  s = s.replace(/https?:\/\/[^\s]+/gi, "");
  s = s.replace(/www\.[^\s]+/gi, "");
  s = s.replace(/ftp:\/\/[^\s]+/gi, "");
  s = s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
  s = s.replace(/\s+/g, " ").trim();
  if (maxLen > 0 && s.length > maxLen) s = s.slice(0, maxLen);
  return s;
}

export function getUnitPrice(item: {
  sellingPrice?: number | null;
  serviceCharge?: number | null;
  unitPrice?: number | null;
  price?: number | null;
  rate?: number | null;
}) {
  if (item.sellingPrice != null && item.sellingPrice !== undefined) return toNum(item.sellingPrice);
  if (item.serviceCharge != null && item.serviceCharge !== undefined) return toNum(item.serviceCharge);
  if (item.unitPrice != null && item.unitPrice !== undefined) return toNum(item.unitPrice);
  if (item.price != null && item.price !== undefined) return toNum(item.price);
  return toNum(item.rate);
}

/** Same rounding the backend uses (Number(x.toFixed(2))) — keeps paise identical */
function fix2(v: number): number {
  return Number(v.toFixed(2));
}

export interface LineCalcResult {
  gross: number;
  discountAmount: number;
  taxable: number;
  taxAmount: number;
  cgstRate: number;
  cgstAmount: number;
  sgstRate: number;
  sgstAmount: number;
  igstRate: number;
  igstAmount: number;
  cessAmount: number;
  total: number;
  /** UNROUNDED values — exactly what backend calculateInvoice accumulates */
  raw: {
    taxable: number;
    discount: number;
    cgst: number;
    sgst: number;
    igst: number;
    cess: number;
    total: number;
  };
}

/**
 * Real-time line calculation for invoice items.
 * Mirrors backend calculateInvoice: header totals must be built from `raw`
 * (unrounded) values and rounded only at the end.
 */
export function calcLine(
  item: {
    quantity?: number | null;
    price?: number | null;
    rate?: number | null;
    unitPrice?: number | null;
    discount?: number | null;
    discountValue?: number | null;
    discountType?: string | null;
    discountAmount?: number | null;
    taxRate?: number | null;
    gstRate?: number | null;
    cessRate?: number | null;
  },
  taxType: TaxType = "INTRA_STATE",
): LineCalcResult {
  const qty = toNum(item.quantity);
  // Backend uses unitPrice
  const unitPrice = toNum(item.unitPrice ?? item.rate ?? item.price);
  const gstRate = toNum(item.taxRate ?? item.gstRate);
  const cessRate = toNum(item.cessRate);

  const grossAmount = round2(qty * unitPrice);

  // Backend: discountAmount is FIXED amount
  const dtype = String(item.discountType || "PERCENTAGE").toUpperCase();
  let discountAmount = toNum(item.discountAmount);
  if (!discountAmount) {
    const discVal = toNum(item.discountValue ?? item.discount);
    if (dtype === "FIXED" || dtype === "fixed") {
      discountAmount = Math.min(discVal, grossAmount);
    } else {
      discountAmount = (grossAmount * discVal) / 100;
    }
  }
  discountAmount = round2(discountAmount);

  // ---- exact backend math (invoiceCalculator.ts) ----
  const grossRaw = qty * unitPrice;
  const taxableRaw = Math.max(0, grossRaw - discountAmount);

  const isInter = taxType === "INTER_STATE";
  let cgstRaw = 0;
  let sgstRaw = 0;
  let igstRaw = 0;

  if (isInter) {
    igstRaw = taxableRaw * (gstRate / 100);
  } else {
    cgstRaw = taxableRaw * (gstRate / 2 / 100);
    sgstRaw = taxableRaw * (gstRate / 2 / 100);
  }

  const cessRaw = taxableRaw * (cessRate / 100);
  const totalRaw = taxableRaw + cgstRaw + sgstRaw + igstRaw + cessRaw;

  return {
    gross: grossAmount,
    discountAmount,
    taxable: fix2(taxableRaw),
    taxAmount: fix2(cgstRaw + sgstRaw + igstRaw),
    cgstRate: isInter ? 0 : gstRate / 2,
    cgstAmount: fix2(cgstRaw),
    sgstRate: isInter ? 0 : gstRate / 2,
    sgstAmount: fix2(sgstRaw),
    igstRate: isInter ? gstRate : 0,
    igstAmount: fix2(igstRaw),
    cessAmount: fix2(cessRaw),
    total: fix2(totalRaw),
    raw: {
      taxable: taxableRaw,
      discount: discountAmount,
      cgst: cgstRaw,
      sgst: sgstRaw,
      igst: igstRaw,
      cess: cessRaw,
      total: totalRaw,
    },
  };
}

export function invoiceDateRange(
  period: string,
): { fromDate?: string; toDate?: string } {
  if (period === "all") return {};
  const now = new Date();
  const fmt = (d: Date) => d.toISOString().split("T")[0];
  switch (period) {
    case "today":
      return { fromDate: fmt(now), toDate: fmt(now) };
    case "7d": {
      const from = new Date(now);
      from.setDate(now.getDate() - 6);
      return { fromDate: fmt(from), toDate: fmt(now) };
    }
    case "30d": {
      const from = new Date(now);
      from.setDate(now.getDate() - 29);
      return { fromDate: fmt(from), toDate: fmt(now) };
    }
    case "month":
      return {
        fromDate: fmt(new Date(now.getFullYear(), now.getMonth(), 1)),
        toDate: fmt(now),
      };
    case "year":
      return {
        fromDate: fmt(new Date(now.getFullYear(), 0, 1)),
        toDate: fmt(now),
      };
    default:
      return {};
  }
}