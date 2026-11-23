// import type {
//   CreateDeliveryChallanItem,
//   CreateDeliveryChallanPayload,
//   DeliveryChallan,
//   DeliveryChallanItem,
//   TaxType,
//   UpdateDeliveryChallanPayload,
// } from "../types/delivery-challan.types";
// import type {
//   DeliveryChallanFormValues,
//   DeliveryChallanItemFormValues,
// } from "../types/delivery-challan-form.types";
// import {
//   isUtgstTerritory,
//   normalizeGstStateCode,
// } from "@/modules/sales/shared/utils/state-code";

// function num(v: unknown): number {
//   if (v === null || v === undefined || v === "") return 0;
//   const n = Number(v);
//   return Number.isFinite(n) ? n : 0;
// }

// function str(v: unknown): string {
//   if (v === null || v === undefined) return "";
//   return String(v);
// }

// function emptyToNull(v: unknown): string | null {
//   const s = str(v).trim();
//   return s === "" ? null : s;
// }

// /** Backend Zod item schema expects string (not null) for optional text fields. */
// function emptyToStr(v: unknown): string {
//   return str(v).trim();
// }

// /**
//  * Optional date for backend z.coerce.date() / z.date().
//  * - valid value → "YYYY-MM-DD"
//  * - empty / invalid → undefined (field omitted; never "" or Invalid Date)
//  */
// function optionalDateYmd(v: unknown): string | undefined {
//   if (v == null) return undefined;
//   const raw = str(v).trim();
//   if (!raw) return undefined;
//   // Already YYYY-MM-DD
//   if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
//     const d = new Date(`${raw}T00:00:00.000Z`);
//     if (Number.isNaN(d.getTime())) return undefined;
//     return raw;
//   }
//   const d = new Date(raw);
//   if (Number.isNaN(d.getTime())) return undefined;
//   return d.toISOString().slice(0, 10);
// }

// export function resolveFinancialYear(dateStr?: string | null): string {
//   if (!dateStr) {
//     const now = new Date();
//     const y = now.getFullYear();
//     const m = now.getMonth() + 1;
//     return m >= 4 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
//   }
//   const d = new Date(dateStr);
//   if (Number.isNaN(d.getTime())) return resolveFinancialYear(null);
//   const y = d.getFullYear();
//   const m = d.getMonth() + 1;
//   return m >= 4 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
// }


// /** Client-side challan number when backend does not auto-generate */
// export function generateChallanNumber(financialYear?: string | null): string {
//   const fy = (financialYear || resolveFinancialYear(null)).replace(/\s+/g, "");
//   const seq = Date.now().toString().slice(-6);
//   return `DC/${fy}/${seq}`;
// }

// export function resolveTaxType(
//   fromStateCode?: string | null,
//   toStateCode?: string | null,
// ): TaxType {
//   // Normalize "04" | "4" | "CH" | "Chandigarh" → GST 2-digit code
//   const a = normalizeGstStateCode(fromStateCode);
//   const b = normalizeGstStateCode(toStateCode);
//   if (!a || !b) return "INTRA_STATE";
//   if (a !== b) return "INTER_STATE";
//   if (isUtgstTerritory(a)) return "INTRA_UT";
//   return "INTRA_STATE";
// }

// export function getEmptyItem(): DeliveryChallanItemFormValues {
//   return {
//     productId: "",
//     variantId: null,
//     itemCode: "",
//     itemName: "",
//     description: null,
//     hsnSacCode: null,
//     unitCode: null,
//     unitName: "NOS",
//     unit: "NOS",
//     quantity: 1,
//     freeQuantity: 0,
//     mrp: null,
//     sellingPrice: null,
//     unitPrice: 0,
//     rate: 0,
//     discountType: "PERCENTAGE",
//     discountValue: 0,
//     discountAmount: 0,
//     gstRate: 0,
//     taxRate: 0,
//     taxableAmount: 0,
//     cgstRate: 0,
//     cgstAmount: 0,
//     sgstRate: 0,
//     sgstAmount: 0,
//     igstRate: 0,
//     igstAmount: 0,
//     utgstRate: 0,
//     utgstAmount: 0,
//     cessRate: 0,
//     cessAmount: 0,
//     lineTotal: 0,
//     stockAvailable: null,
//     batchNumber: null,
//     serialNumber: null,
//     expiryDate: null,
//     isTaxInclusive: false,
//     remarks: null,
//   };
// }

// export function getDefaultDeliveryChallanValues(): DeliveryChallanFormValues {
//   const today = new Date().toISOString().slice(0, 10);
//   return {
//     challanNumber: "",
//     challanDate: today,
//     financialYear: resolveFinancialYear(today),
//     status: "DRAFT",
//     challanType: "OUTWARD",
//     deliveryReason: "DELIVERY",
//     fromLocationType: "BRANCH",
//     fromLocationName: "",
//     toLocationType: "CUSTOMER",
//     toLocationName: "",
//     customerId: null,
//     consigneeName: "",
//     consigneeCompanyName: "",
//     consigneeGSTIN: "",
//     consigneePAN: "",
//     consigneePhone: "",
//     consigneeEmail: null,
//     consignerLegalName: "",
//     consignerTradeName: "",
//     consignerGSTIN: "",
//     consignerPAN: "",
//     consignerPhone: "",
//     consignerEmail: null,
//     fromAddressLine1: "",
//     fromAddressLine2: "",
//     fromCity: "",
//     fromState: "",
//     fromStateCode: "",
//     fromPincode: "",
//     fromCountry: "India",
//     toAddressLine1: "",
//     toAddressLine2: "",
//     toCity: "",
//     toState: "",
//     toStateCode: "",
//     toPincode: "",
//     toCountry: "India",
//     transporterName: "",
//     transporterGSTIN: "",
//     transporterId: "",
//     vehicleNumber: "",
//     transportMode: "",
//     lrNumber: "",
//     eWayBillNumber: "",
//     expectedDeliveryDate: null,
//     taxType: "INTRA_STATE",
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
//     remarks: null,
//     termsAndConditions: null,
//     items: [getEmptyItem()],
//   };
// }

// /** Maps useBusiness() BusinessContext → form defaults (from / consigner snapshot) */
// export function getSessionFormDefaults(ctx?: {
//   user?: { id?: string; name?: string; email?: string; phone?: string | null } | null;
//   business?: {
//     id?: string;
//     name?: string;
//     legalName?: string | null;
//     gstin?: string | null;
//     pan?: string | null;
//     phone?: string | null;
//     email?: string | null;
//     addressLine1?: string | null;
//     addressLine2?: string | null;
//     city?: string | null;
//     state?: string | null;
//     stateCode?: string | null;
//     pincode?: string | null;
//     country?: string;
//     branchId?: string | null;
//     branchName?: string | null;
//   } | null;
// } | null): Partial<DeliveryChallanFormValues> {
//   const b = ctx?.business;
//   if (!b) return {};
//   return {
//     consignerLegalName: b.legalName || b.name || "",
//     consignerTradeName: b.name || "",
//     consignerGSTIN: b.gstin || "",
//     consignerPAN: b.pan || "",
//     consignerPhone: b.phone || "",
//     consignerEmail: b.email || null,
//     fromAddressLine1: b.addressLine1 || "",
//     fromAddressLine2: b.addressLine2 || "",
//     fromCity: b.city || "",
//     fromState: b.state || "",
//     fromStateCode: b.stateCode || "",
//     fromPincode: b.pincode || "",
//     fromCountry: b.country || "India",
//     fromLocationName: b.branchName || b.name || "",
//   };
// }

// export function mapItemToForm(
//   item: DeliveryChallanItem,
// ): DeliveryChallanItemFormValues {
//   return {
//     id: item.id,
//     productId: item.productId || "",
//     variantId: item.variantId ?? null,
//     itemCode: item.itemCode || "",
//     itemName: item.itemName || "",
//     description: item.description ?? null,
//     hsnSacCode: item.hsnSacCode ?? null,
//     unitCode: item.unitCode ?? null,
//     unitName: item.unitName || "NOS",
//     unit: item.unitName || "NOS",
//     quantity: num(item.quantity) || 1,
//     freeQuantity: num(item.freeQuantity),
//     mrp: item.mrp ?? null,
//     sellingPrice: item.sellingPrice ?? null,
//     unitPrice: num(item.unitPrice ?? item.sellingPrice),
//     rate: num(item.unitPrice ?? item.sellingPrice),
//     discountType: "PERCENTAGE",
//     discountValue: 0,
//     discountAmount: num(item.discountAmount),
//     gstRate: num(item.gstRate),
//     taxRate: num(item.gstRate),
//     taxableAmount: num(item.taxableAmount),
//     cgstRate: num(item.cgstRate),
//     cgstAmount: num(item.cgstAmount),
//     sgstRate: num(item.sgstRate),
//     sgstAmount: num(item.sgstAmount),
//     igstRate: num(item.igstRate),
//     igstAmount: num(item.igstAmount),
//     cessRate: num(item.cessRate),
//     cessAmount: num(item.cessAmount),
//     lineTotal: num(item.lineTotal),
//     batchNumber: item.batchNumber ?? null,
//     serialNumber: item.serialNumber ?? null,
//     expiryDate: item.expiryDate
//       ? String(item.expiryDate).slice(0, 10)
//       : null,
//     isTaxInclusive: !!item.isTaxInclusive,
//     remarks: item.remarks ?? null,
//   };
// }

// export function mapDeliveryChallanToFormValues(
//   challan: DeliveryChallan,
// ): DeliveryChallanFormValues {
//   const items =
//     challan.items && challan.items.length > 0
//       ? challan.items.map(mapItemToForm)
//       : [getEmptyItem()];

//   return {
//     challanNumber: challan.challanNumber || "",
//     challanDate: challan.challanDate
//       ? String(challan.challanDate).slice(0, 10)
//       : new Date().toISOString().slice(0, 10),
//     financialYear: challan.financialYear || resolveFinancialYear(challan.challanDate),
//     status: challan.status || "DRAFT",
//     challanType: challan.challanType || "OUTWARD",
//     deliveryReason: challan.deliveryReason || "DELIVERY",
//     fromLocationType: challan.fromLocationType || "BRANCH",
//     fromLocationName: challan.fromLocationName || "",
//     toLocationType: challan.toLocationType || "CUSTOMER",
//     toLocationName: challan.toLocationName || "",
//     customerId: challan.customerId ?? null,
//     consigneeName: challan.consigneeName || "",
//     consigneeCompanyName: challan.consigneeCompanyName || "",
//     consigneeGSTIN: challan.consigneeGSTIN || "",
//     consigneePAN: challan.consigneePAN || "",
//     consigneePhone: challan.consigneePhone || "",
//     consigneeEmail: challan.consigneeEmail ?? null,
//     consignerLegalName: challan.consignerLegalName || "",
//     consignerTradeName: challan.consignerTradeName || "",
//     consignerGSTIN: challan.consignerGSTIN || "",
//     consignerPAN: challan.consignerPAN || "",
//     consignerPhone: challan.consignerPhone || "",
//     consignerEmail: challan.consignerEmail ?? null,
//     fromAddressLine1: challan.fromAddressLine1 || "",
//     fromAddressLine2: challan.fromAddressLine2 || "",
//     fromCity: challan.fromCity || "",
//     fromState: challan.fromState || "",
//     fromStateCode: challan.fromStateCode || "",
//     fromPincode: challan.fromPincode || "",
//     fromCountry: challan.fromCountry || "India",
//     toAddressLine1: challan.toAddressLine1 || "",
//     toAddressLine2: challan.toAddressLine2 || "",
//     toCity: challan.toCity || "",
//     toState: challan.toState || "",
//     toStateCode: challan.toStateCode || "",
//     toPincode: challan.toPincode || "",
//     toCountry: challan.toCountry || "India",
//     transporterName: challan.transporterName || "",
//     transporterGSTIN: challan.transporterGSTIN || "",
//     transporterId: challan.transporterId || "",
//     vehicleNumber: challan.vehicleNumber || "",
//     transportMode: challan.transportMode || "",
//     lrNumber: challan.lrNumber || "",
//     eWayBillNumber: challan.eWayBillNumber || "",
//     expectedDeliveryDate: challan.expectedDeliveryDate
//       ? String(challan.expectedDeliveryDate).slice(0, 10)
//       : null,
//     taxType: resolveTaxType(challan.fromStateCode, challan.toStateCode),
//     totalItems: num(challan.totalItems),
//     totalQuantity: num(challan.totalQuantity),
//     taxableAmount: num(challan.taxableAmount),
//     discountAmount: num(challan.discountAmount),
//     cgstAmount: num(challan.cgstAmount),
//     sgstAmount: num(challan.sgstAmount),
//     igstAmount: num(challan.igstAmount),
//     cessAmount: num(challan.cessAmount),
//     roundOffAmount: num(challan.roundOffAmount),
//     grandTotal: num(challan.grandTotal),
//     remarks: challan.remarks ?? null,
//     termsAndConditions: challan.termsAndConditions ?? null,
//     items,
//   };
// }

// export function calcLine(
//   item: {
//     quantity?: number | string | null;
//     freeQuantity?: number | string | null;
//     unitPrice?: number | string | null;
//     rate?: number | string | null;
//     price?: number | string | null;
//     sellingPrice?: number | string | null;
//     discountValue?: number | string | null;
//     discountAmount?: number | string | null;
//     discountType?: string | null;
//     gstRate?: number | string | null;
//     taxRate?: number | string | null;
//     cessRate?: number | string | null;
//     isTaxInclusive?: boolean;
//   },
//   taxType: TaxType = "INTRA_STATE",
// ) {
//   const qty = num(item.quantity);
//   const unitPrice = num(
//     item.unitPrice ?? item.price ?? item.rate ?? item.sellingPrice,
//   );
//   const gross = Math.round(qty * unitPrice * 100) / 100;

//   const dtype = String(item.discountType || "PERCENTAGE").toUpperCase();
//   const discVal = num(item.discountValue ?? item.discountAmount);
//   let discountAmount = 0;
//   if (dtype === "FIXED") discountAmount = Math.min(discVal, gross);
//   else discountAmount = (gross * discVal) / 100;
//   discountAmount =
//     Math.round(Math.min(Math.max(discountAmount, 0), gross) * 100) / 100;

//   let taxable = Math.max(0, Math.round((gross - discountAmount) * 100) / 100);
//   const taxRate = num(item.gstRate ?? item.taxRate);
//   const cessRate = num(item.cessRate);

//   // Tax-inclusive handling
//   if (item.isTaxInclusive && taxRate > 0) {
//     const divisor = 1 + taxRate / 100 + cessRate / 100;
//     taxable = Math.round((taxable / divisor) * 100) / 100;
//   }

//   const taxAmount = Math.round(((taxable * taxRate) / 100) * 100) / 100;
//   const cessAmount = Math.round(((taxable * cessRate) / 100) * 100) / 100;
//   const isInter = taxType === "INTER_STATE";
//   const isUt = taxType === "INTRA_UT";

//   // INTRA_STATE → CGST + SGST
//   // INTRA_UT    → CGST + UTGST
//   // INTER_STATE → IGST
//   const half = Math.round((taxAmount / 2) * 100) / 100;
//   const otherHalf = Math.round((taxAmount - half) * 100) / 100;

//   const cgstRate = isInter ? 0 : taxRate / 2;
//   const sgstRate = isInter || isUt ? 0 : taxRate / 2;
//   const utgstRate = isUt ? taxRate / 2 : 0;
//   const igstRate = isInter ? taxRate : 0;

//   const cgstAmt = isInter ? 0 : half;
//   const sgstAmt = isInter || isUt ? 0 : otherHalf;
//   const utgstAmt = isUt ? otherHalf : 0;
//   const igstAmt = isInter ? taxAmount : 0;

//   const lineTotal =
//     Math.round((taxable + taxAmount + cessAmount) * 100) / 100;

//   return {
//     gross,
//     discountAmount,
//     taxable,
//     taxAmount,
//     cessAmount,
//     cgstRate,
//     sgstRate,
//     utgstRate,
//     igstRate,
//     cgstAmount: cgstAmt,
//     sgstAmount: sgstAmt,
//     utgstAmount: utgstAmt,
//     igstAmount: igstAmt,
//     lineTotal,
//   };
// }

// export function applyTotalsToValues(
//   values: DeliveryChallanFormValues,
//   roundOffEnabled = true,
// ): DeliveryChallanFormValues {
//   const taxType = (values.taxType || "INTRA_STATE") as TaxType;
//   const items = (values.items || []).map((it) => {
//     const calc = calcLine(it, taxType);
//     return {
//       ...it,
//       unitPrice: num(it.unitPrice ?? it.rate ?? it.price),
//       discountAmount: calc.discountAmount,
//       taxableAmount: calc.taxable,
//       cgstRate: calc.cgstRate,
//       sgstRate: calc.sgstRate,
//       utgstRate: calc.utgstRate,
//       igstRate: calc.igstRate,
//       cgstAmount: calc.cgstAmount,
//       sgstAmount: calc.sgstAmount,
//       utgstAmount: calc.utgstAmount,
//       igstAmount: calc.igstAmount,
//       cessAmount: calc.cessAmount,
//       lineTotal: calc.lineTotal,
//       taxRate: num(it.gstRate ?? it.taxRate),
//       gstRate: num(it.gstRate ?? it.taxRate),
//     };
//   });

//   const filled = items.filter(
//     (it) => (it.itemName || "").trim() || it.productId,
//   );

//   let taxable = 0;
//   let discount = 0;
//   let cgst = 0;
//   let sgst = 0;
//   let utgst = 0;
//   let igst = 0;
//   let cess = 0;
//   let totalQty = 0;

//   for (const it of filled) {
//     taxable += num(it.taxableAmount);
//     discount += num(it.discountAmount);
//     cgst += num(it.cgstAmount);
//     sgst += num(it.sgstAmount);
//     utgst += num(it.utgstAmount);
//     igst += num(it.igstAmount);
//     cess += num(it.cessAmount);
//     totalQty += num(it.quantity) + num(it.freeQuantity);
//   }

//   taxable = Math.round(taxable * 100) / 100;
//   discount = Math.round(discount * 100) / 100;
//   cgst = Math.round(cgst * 100) / 100;
//   sgst = Math.round(sgst * 100) / 100;
//   utgst = Math.round(utgst * 100) / 100;
//   igst = Math.round(igst * 100) / 100;
//   cess = Math.round(cess * 100) / 100;

//   // UTGST is parallel to SGST for grand total
//   const rawTotal = taxable + cgst + sgst + utgst + igst + cess;
//   let roundOff = 0;
//   let grandTotal = Math.round(rawTotal * 100) / 100;

//   if (roundOffEnabled) {
//     const rounded = Math.round(rawTotal);
//     roundOff = Math.round((rounded - rawTotal) * 100) / 100;
//     grandTotal = rounded;
//   }

//   return {
//     ...values,
//     items,
//     totalItems: filled.length,
//     totalQuantity: Math.round(totalQty * 1000) / 1000,
//     taxableAmount: taxable,
//     discountAmount: discount,
//     cgstAmount: cgst,
//     // Backend has no utgstAmount column yet — fold UTGST into sgst for payload safety
//     sgstAmount: Math.round((sgst + utgst) * 100) / 100,
//     igstAmount: igst,
//     cessAmount: cess,
//     roundOffAmount: roundOff,
//     grandTotal,
//   };
// }

// function mapItemToPayload(
//   item: DeliveryChallanItemFormValues,
//   lineNumber: number,
//   taxType: TaxType,
// ): CreateDeliveryChallanItem {
//   const calc = calcLine(item, taxType);
//   // Optional text → ""; optional dates → omit if empty (never "" / Invalid Date)
//   const expiryDate = optionalDateYmd(item.expiryDate);

//   const payload: CreateDeliveryChallanItem = {
//     productId: item.productId || `manual-${lineNumber}`,
//     variantId: item.variantId ? String(item.variantId) : "",
//     itemCode: item.itemCode || item.itemName?.slice(0, 20) || `ITEM-${lineNumber}`,
//     itemName: item.itemName || "",
//     description: emptyToStr(item.description),
//     hsnSacCode: emptyToStr(item.hsnSacCode),
//     unitCode: emptyToStr(item.unitCode || item.unit),
//     unitName: item.unitName || item.unit || "NOS",
//     quantity: num(item.quantity),
//     freeQuantity: num(item.freeQuantity),
//     mrp: item.mrp != null ? num(item.mrp) : null,
//     sellingPrice:
//       item.sellingPrice != null ? num(item.sellingPrice) : num(item.unitPrice),
//     unitPrice: num(item.unitPrice ?? item.rate ?? item.price),
//     discountAmount: calc.discountAmount,
//     taxableAmount: calc.taxable,
//     gstRate: num(item.gstRate ?? item.taxRate),
//     cgstRate: calc.cgstRate,
//     cgstAmount: calc.cgstAmount,
//     // Backend has no UTGST columns yet — map UTGST into SGST fields for storage
//     sgstRate: calc.sgstRate || calc.utgstRate,
//     sgstAmount: Math.round((calc.sgstAmount + calc.utgstAmount) * 100) / 100,
//     igstRate: calc.igstRate,
//     igstAmount: calc.igstAmount,
//     cessRate: num(item.cessRate),
//     cessAmount: calc.cessAmount,
//     lineTotal: calc.lineTotal,
//     batchNumber: emptyToStr(item.batchNumber),
//     serialNumber: emptyToStr(item.serialNumber),
//     isTaxInclusive: !!item.isTaxInclusive,
//     remarks: emptyToStr(item.remarks),
//     lineNumber,
//   };

//   // Only attach when valid YYYY-MM-DD — backend z.coerce.date() rejects "" / Invalid Date
//   if (expiryDate) {
//     payload.expiryDate = expiryDate;
//   }

//   return payload;
// }

// export function sanitizeCreatePayload(
//   values: DeliveryChallanFormValues,
// ): CreateDeliveryChallanPayload {
//   const taxType = (values.taxType ||
//     resolveTaxType(values.fromStateCode, values.toStateCode)) as TaxType;
//   const withTotals = applyTotalsToValues(values);

//   const items = (withTotals.items || [])
//     .filter((it) => (it.itemName || "").trim() || it.productId)
//     .map((it, idx) => mapItemToPayload(it, idx + 1, taxType));

//   if (items.length === 0) {
//     throw new Error("At least one item is required");
//   }

//   const financialYear =
//     (values.financialYear || "").trim() ||
//     resolveFinancialYear(values.challanDate);

//   const challanNumber =
//     (values.challanNumber || "").trim() ||
//     generateChallanNumber(financialYear);

//   // Ensure valid YYYY-MM-DD for backend z.coerce.date()
//   let challanDate = (values.challanDate || "").trim();
//   if (!challanDate) {
//     challanDate = new Date().toISOString().slice(0, 10);
//   }
//   const d = new Date(challanDate);
//   if (Number.isNaN(d.getTime())) {
//     challanDate = new Date().toISOString().slice(0, 10);
//   } else {
//     challanDate = d.toISOString().slice(0, 10);
//   }

//   const challanType = (values.challanType ||
//     "OUTWARD") as CreateDeliveryChallanPayload["challanType"];
//   const deliveryReason = (values.deliveryReason ||
//     "DELIVERY") as CreateDeliveryChallanPayload["deliveryReason"];
//   const fromLocationType = (values.fromLocationType ||
//     "BRANCH") as CreateDeliveryChallanPayload["fromLocationType"];
//   const toLocationType = (values.toLocationType ||
//     "CUSTOMER") as CreateDeliveryChallanPayload["toLocationType"];

//   const fromLocationName =
//     (values.fromLocationName || "").trim() || "Source";
//   const toLocationName =
//     (values.toLocationName || "").trim() || "Destination";

//   // Omit when empty/invalid — same rule as item expiryDate
//   const expectedDeliveryDate = optionalDateYmd(values.expectedDeliveryDate);

//   return {
//     challanNumber,
//     challanDate,
//     financialYear,
//     challanType,
//     deliveryReason,

//     fromLocationType,
//     fromLocationName,
//     toLocationType,
//     toLocationName,

//     customerId: emptyToNull(values.customerId) ?? undefined,
//     consigneeName: emptyToNull(values.consigneeName) ?? undefined,
//     consigneeCompanyName:
//       emptyToNull(values.consigneeCompanyName) ?? undefined,
//     consigneeGSTIN: emptyToNull(values.consigneeGSTIN) ?? undefined,
//     consigneePAN: emptyToNull(values.consigneePAN) ?? undefined,
//     consigneePhone: emptyToNull(values.consigneePhone) ?? undefined,
//     consigneeEmail: emptyToNull(values.consigneeEmail) ?? undefined,

//     consignerLegalName:
//       emptyToNull(values.consignerLegalName) ?? undefined,
//     consignerTradeName:
//       emptyToNull(values.consignerTradeName) ?? undefined,
//     consignerGSTIN: emptyToNull(values.consignerGSTIN) ?? undefined,
//     consignerPAN: emptyToNull(values.consignerPAN) ?? undefined,
//     consignerPhone: emptyToNull(values.consignerPhone) ?? undefined,
//     consignerEmail: emptyToNull(values.consignerEmail) ?? undefined,

//     fromAddressLine1: emptyToNull(values.fromAddressLine1) ?? undefined,
//     fromAddressLine2: emptyToNull(values.fromAddressLine2) ?? undefined,
//     fromCity: emptyToNull(values.fromCity) ?? undefined,
//     fromState: emptyToNull(values.fromState) ?? undefined,
//     fromStateCode: emptyToNull(values.fromStateCode) ?? undefined,
//     fromPincode: emptyToNull(values.fromPincode) ?? undefined,
//     fromCountry: values.fromCountry || "India",

//     toAddressLine1: emptyToNull(values.toAddressLine1) ?? undefined,
//     toAddressLine2: emptyToNull(values.toAddressLine2) ?? undefined,
//     toCity: emptyToNull(values.toCity) ?? undefined,
//     toState: emptyToNull(values.toState) ?? undefined,
//     toStateCode: emptyToNull(values.toStateCode) ?? undefined,
//     toPincode: emptyToNull(values.toPincode) ?? undefined,
//     toCountry: values.toCountry || "India",

//     transporterName: emptyToNull(values.transporterName) ?? undefined,
//     transporterGSTIN: emptyToNull(values.transporterGSTIN) ?? undefined,
//     transporterId: emptyToNull(values.transporterId) ?? undefined,
//     vehicleNumber: emptyToNull(values.vehicleNumber) ?? undefined,
//     transportMode: (values.transportMode ||
//       undefined) as CreateDeliveryChallanPayload["transportMode"],
//     lrNumber: emptyToNull(values.lrNumber) ?? undefined,
//     eWayBillNumber: emptyToNull(values.eWayBillNumber) ?? undefined,
//     expectedDeliveryDate,

//     remarks: emptyToNull(values.remarks) ?? undefined,
//     termsAndConditions:
//       emptyToNull(values.termsAndConditions) ?? undefined,

//     items,
//   };
// }

// export function sanitizeUpdatePayload(
//   values: DeliveryChallanFormValues,
// ): UpdateDeliveryChallanPayload {
//   return sanitizeCreatePayload(values);
// }
import type {
  CreateDeliveryChallanItem,
  CreateDeliveryChallanPayload,
  DeliveryChallan,
  DeliveryChallanItem,
  TaxType,
  UpdateDeliveryChallanPayload,
} from "../types/delivery-challan.types";
import type {
  DeliveryChallanFormValues,
  DeliveryChallanItemFormValues,
} from "../types/delivery-challan-form.types";
import {
  isUtgstTerritory,
  normalizeGstStateCode,
} from "@/modules/sales/shared/utils/state-code";

function num(v: unknown): number {
  if (v === null || v === undefined || v === "") return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function str(v: unknown): string {
  if (v === null || v === undefined) return "";
  return String(v);
}

function emptyToNull(v: unknown): string | null {
  const s = str(v).trim();
  return s === "" ? null : s;
}

/** Backend Zod item schema expects string (not null) for optional text fields. */
function emptyToStr(v: unknown): string {
  return str(v).trim();
}

/**
 * Optional date for backend z.coerce.date() / z.date().
 * - valid value → "YYYY-MM-DD"
 * - empty / invalid → undefined (field omitted; never "" or Invalid Date)
 */
function optionalDateYmd(v: unknown): string | undefined {
  if (v == null) return undefined;
  const raw = str(v).trim();
  if (!raw) return undefined;
  // Already YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const d = new Date(`${raw}T00:00:00.000Z`);
    if (Number.isNaN(d.getTime())) return undefined;
    return raw;
  }
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return undefined;
  return d.toISOString().slice(0, 10);
}

export function resolveFinancialYear(dateStr?: string | null): string {
  if (!dateStr) {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    return m >= 4 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
  }
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return resolveFinancialYear(null);
  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  return m >= 4 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
}


/** Client-side challan number when backend does not auto-generate */
export function generateChallanNumber(financialYear?: string | null): string {
  const fy = (financialYear || resolveFinancialYear(null)).replace(/\s+/g, "");
  const seq = Date.now().toString().slice(-6);
  return `DC/${fy}/${seq}`;
}

export function resolveTaxType(
  fromStateCode?: string | null,
  toStateCode?: string | null,
): TaxType {
  // Normalize "04" | "4" | "CH" | "Chandigarh" → GST 2-digit code
  const a = normalizeGstStateCode(fromStateCode);
  const b = normalizeGstStateCode(toStateCode);
  if (!a || !b) return "INTRA_STATE";
  if (a !== b) return "INTER_STATE";
  if (isUtgstTerritory(a)) return "INTRA_UT";
  return "INTRA_STATE";
}

export function getEmptyItem(): DeliveryChallanItemFormValues {
  return {
    productId: "",
    variantId: null,
    itemCode: "",
    itemName: "",
    description: null,
    hsnSacCode: null,
    unitCode: null,
    unitName: "NOS",
    unit: "NOS",
    quantity: 1,
    freeQuantity: 0,
    mrp: null,
    sellingPrice: null,
    unitPrice: 0,
    rate: 0,
    discountType: "PERCENTAGE",
    discountValue: 0,
    discountAmount: 0,
    gstRate: 0,
    taxRate: 0,
    taxableAmount: 0,
    cgstRate: 0,
    cgstAmount: 0,
    sgstRate: 0,
    sgstAmount: 0,
    igstRate: 0,
    igstAmount: 0,
    utgstRate: 0,
    utgstAmount: 0,
    cessRate: 0,
    cessAmount: 0,
    lineTotal: 0,
    stockAvailable: null,
    batchNumber: null,
    serialNumber: null,
    expiryDate: null,
    isTaxInclusive: false,
    remarks: null,
  };
}

export function getDefaultDeliveryChallanValues(): DeliveryChallanFormValues {
  const today = new Date().toISOString().slice(0, 10);
  return {
    challanNumber: "",
    challanDate: today,
    financialYear: resolveFinancialYear(today),
    status: "DRAFT",
    challanType: "OUTWARD",
    deliveryReason: "DELIVERY",
    fromLocationType: "BRANCH",
    fromLocationName: "",
    toLocationType: "CUSTOMER",
    toLocationName: "",
    customerId: null,
    consigneeName: "",
    consigneeCompanyName: "",
    consigneeGSTIN: "",
    consigneePAN: "",
    consigneePhone: "",
    consigneeEmail: null,
    consignerLegalName: "",
    consignerTradeName: "",
    consignerGSTIN: "",
    consignerPAN: "",
    consignerPhone: "",
    consignerEmail: null,
    fromAddressLine1: "",
    fromAddressLine2: "",
    fromCity: "",
    fromState: "",
    fromStateCode: "",
    fromPincode: "",
    fromCountry: "India",
    toAddressLine1: "",
    toAddressLine2: "",
    toCity: "",
    toState: "",
    toStateCode: "",
    toPincode: "",
    toCountry: "India",
    transporterName: "",
    transporterGSTIN: "",
    transporterId: "",
    vehicleNumber: "",
    transportMode: "",
    lrNumber: "",
    eWayBillNumber: "",
    expectedDeliveryDate: null,
    taxType: "INTRA_STATE",
    totalItems: 0,
    totalQuantity: 0,
    taxableAmount: 0,
    discountAmount: 0,
    cgstAmount: 0,
    sgstAmount: 0,
    igstAmount: 0,
    cessAmount: 0,
    roundOffAmount: 0,
    grandTotal: 0,
    remarks: null,
    termsAndConditions: null,
    items: [getEmptyItem()],
  };
}

/** Maps useBusiness() BusinessContext → form defaults (from / consigner snapshot) */
export function getSessionFormDefaults(ctx?: {
  user?: { id?: string; name?: string; email?: string; phone?: string | null } | null;
  business?: {
    id?: string;
    name?: string;
    legalName?: string | null;
    gstin?: string | null;
    pan?: string | null;
    phone?: string | null;
    email?: string | null;
    addressLine1?: string | null;
    addressLine2?: string | null;
    city?: string | null;
    state?: string | null;
    stateCode?: string | null;
    pincode?: string | null;
    country?: string;
    branchId?: string | null;
    branchName?: string | null;
  } | null;
} | null): Partial<DeliveryChallanFormValues> {
  const b = ctx?.business;
  if (!b) return {};
  return {
    consignerLegalName: b.legalName || b.name || "",
    consignerTradeName: b.name || "",
    consignerGSTIN: b.gstin || "",
    consignerPAN: b.pan || "",
    consignerPhone: b.phone || "",
    consignerEmail: b.email || null,
    fromAddressLine1: b.addressLine1 || "",
    fromAddressLine2: b.addressLine2 || "",
    fromCity: b.city || "",
    fromState: b.state || "",
    fromStateCode: b.stateCode || "",
    fromPincode: b.pincode || "",
    fromCountry: b.country || "India",
    fromLocationName: b.branchName || b.name || "",
  };
}

export function mapItemToForm(
  item: DeliveryChallanItem,
): DeliveryChallanItemFormValues {
  return {
    id: item.id,
    productId: item.productId || "",
    variantId: item.variantId ?? null,
    itemCode: item.itemCode || "",
    itemName: item.itemName || "",
    description: item.description ?? null,
    hsnSacCode: item.hsnSacCode ?? null,
    unitCode: item.unitCode ?? null,
    unitName: item.unitName || "NOS",
    unit: item.unitName || "NOS",
    quantity: num(item.quantity) || 1,
    freeQuantity: num(item.freeQuantity),
    mrp: item.mrp ?? null,
    sellingPrice: item.sellingPrice ?? null,
    unitPrice: num(item.unitPrice ?? item.sellingPrice),
    rate: num(item.unitPrice ?? item.sellingPrice),
    discountType: "PERCENTAGE",
    discountValue: 0,
    discountAmount: num(item.discountAmount),
    gstRate: num(item.gstRate),
    taxRate: num(item.gstRate),
    taxableAmount: num(item.taxableAmount),
    cgstRate: num(item.cgstRate),
    cgstAmount: num(item.cgstAmount),
    sgstRate: num(item.sgstRate),
    sgstAmount: num(item.sgstAmount),
    igstRate: num(item.igstRate),
    igstAmount: num(item.igstAmount),
    cessRate: num(item.cessRate),
    cessAmount: num(item.cessAmount),
    lineTotal: num(item.lineTotal),
    batchNumber: item.batchNumber ?? null,
    serialNumber: item.serialNumber ?? null,
    expiryDate: item.expiryDate
      ? String(item.expiryDate).slice(0, 10)
      : null,
    isTaxInclusive: !!item.isTaxInclusive,
    remarks: item.remarks ?? null,
  };
}

export function mapDeliveryChallanToFormValues(
  challan: DeliveryChallan,
): DeliveryChallanFormValues {
  const items =
    challan.items && challan.items.length > 0
      ? challan.items.map(mapItemToForm)
      : [getEmptyItem()];

  return {
    challanNumber: challan.challanNumber || "",
    challanDate: challan.challanDate
      ? String(challan.challanDate).slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    financialYear: challan.financialYear || resolveFinancialYear(challan.challanDate),
    status: challan.status || "DRAFT",
    challanType: challan.challanType || "OUTWARD",
    deliveryReason: challan.deliveryReason || "DELIVERY",
    fromLocationType: challan.fromLocationType || "BRANCH",
    fromLocationName: challan.fromLocationName || "",
    toLocationType: challan.toLocationType || "CUSTOMER",
    toLocationName: challan.toLocationName || "",
    customerId: challan.customerId ?? null,
    consigneeName: challan.consigneeName || "",
    consigneeCompanyName: challan.consigneeCompanyName || "",
    consigneeGSTIN: challan.consigneeGSTIN || "",
    consigneePAN: challan.consigneePAN || "",
    consigneePhone: challan.consigneePhone || "",
    consigneeEmail: challan.consigneeEmail ?? null,
    consignerLegalName: challan.consignerLegalName || "",
    consignerTradeName: challan.consignerTradeName || "",
    consignerGSTIN: challan.consignerGSTIN || "",
    consignerPAN: challan.consignerPAN || "",
    consignerPhone: challan.consignerPhone || "",
    consignerEmail: challan.consignerEmail ?? null,
    fromAddressLine1: challan.fromAddressLine1 || "",
    fromAddressLine2: challan.fromAddressLine2 || "",
    fromCity: challan.fromCity || "",
    fromState: challan.fromState || "",
    fromStateCode: challan.fromStateCode || "",
    fromPincode: challan.fromPincode || "",
    fromCountry: challan.fromCountry || "India",
    toAddressLine1: challan.toAddressLine1 || "",
    toAddressLine2: challan.toAddressLine2 || "",
    toCity: challan.toCity || "",
    toState: challan.toState || "",
    toStateCode: challan.toStateCode || "",
    toPincode: challan.toPincode || "",
    toCountry: challan.toCountry || "India",
    transporterName: challan.transporterName || "",
    transporterGSTIN: challan.transporterGSTIN || "",
    transporterId: challan.transporterId || "",
    vehicleNumber: challan.vehicleNumber || "",
    transportMode: challan.transportMode || "",
    lrNumber: challan.lrNumber || "",
    eWayBillNumber: challan.eWayBillNumber || "",
    expectedDeliveryDate: challan.expectedDeliveryDate
      ? String(challan.expectedDeliveryDate).slice(0, 10)
      : null,
    taxType: resolveTaxType(challan.fromStateCode, challan.toStateCode),
    totalItems: num(challan.totalItems),
    totalQuantity: num(challan.totalQuantity),
    taxableAmount: num(challan.taxableAmount),
    discountAmount: num(challan.discountAmount),
    cgstAmount: num(challan.cgstAmount),
    sgstAmount: num(challan.sgstAmount),
    igstAmount: num(challan.igstAmount),
    cessAmount: num(challan.cessAmount),
    roundOffAmount: num(challan.roundOffAmount),
    grandTotal: num(challan.grandTotal),
    remarks: challan.remarks ?? null,
    termsAndConditions: challan.termsAndConditions ?? null,
    items,
  };
}

export function calcLine(
  item: {
    quantity?: number | string | null;
    freeQuantity?: number | string | null;
    unitPrice?: number | string | null;
    rate?: number | string | null;
    price?: number | string | null;
    sellingPrice?: number | string | null;
    discountValue?: number | string | null;
    discountAmount?: number | string | null;
    discountType?: string | null;
    gstRate?: number | string | null;
    taxRate?: number | string | null;
    cessRate?: number | string | null;
    isTaxInclusive?: boolean;
  },
  taxType: TaxType = "INTRA_STATE",
) {
  const qty = num(item.quantity);
  const unitPrice = num(
    item.unitPrice ?? item.price ?? item.rate ?? item.sellingPrice,
  );
  const gross = Math.round(qty * unitPrice * 100) / 100;

  const dtype = String(item.discountType || "PERCENTAGE").toUpperCase();
  const discVal = num(item.discountValue ?? item.discountAmount);
  let discountAmount = 0;
  if (dtype === "FIXED") discountAmount = Math.min(discVal, gross);
  else discountAmount = (gross * discVal) / 100;
  discountAmount =
    Math.round(Math.min(Math.max(discountAmount, 0), gross) * 100) / 100;

  let taxable = Math.max(0, Math.round((gross - discountAmount) * 100) / 100);
  const taxRate = num(item.gstRate ?? item.taxRate);
  const cessRate = num(item.cessRate);

  // Tax-inclusive handling
  if (item.isTaxInclusive && taxRate > 0) {
    const divisor = 1 + taxRate / 100 + cessRate / 100;
    taxable = Math.round((taxable / divisor) * 100) / 100;
  }

  const taxAmount = Math.round(((taxable * taxRate) / 100) * 100) / 100;
  const cessAmount = Math.round(((taxable * cessRate) / 100) * 100) / 100;
  const isInter = taxType === "INTER_STATE";
  const isUt = taxType === "INTRA_UT";

  // INTRA_STATE → CGST + SGST
  // INTRA_UT    → CGST + UTGST
  // INTER_STATE → IGST
  const half = Math.round((taxAmount / 2) * 100) / 100;
  const otherHalf = Math.round((taxAmount - half) * 100) / 100;

  const cgstRate = isInter ? 0 : taxRate / 2;
  const sgstRate = isInter || isUt ? 0 : taxRate / 2;
  const utgstRate = isUt ? taxRate / 2 : 0;
  const igstRate = isInter ? taxRate : 0;

  const cgstAmt = isInter ? 0 : half;
  const sgstAmt = isInter || isUt ? 0 : otherHalf;
  const utgstAmt = isUt ? otherHalf : 0;
  const igstAmt = isInter ? taxAmount : 0;

  const lineTotal =
    Math.round((taxable + taxAmount + cessAmount) * 100) / 100;

  return {
    gross,
    discountAmount,
    taxable,
    taxAmount,
    cessAmount,
    cgstRate,
    sgstRate,
    utgstRate,
    igstRate,
    cgstAmount: cgstAmt,
    sgstAmount: sgstAmt,
    utgstAmount: utgstAmt,
    igstAmount: igstAmt,
    lineTotal,
  };
}

export function applyTotalsToValues(
  values: DeliveryChallanFormValues,
  roundOffEnabled = true,
): DeliveryChallanFormValues {
  const taxType = (values.taxType || "INTRA_STATE") as TaxType;
  const items = (values.items || []).map((it) => {
    const calc = calcLine(it, taxType);
    return {
      ...it,
      unitPrice: num(it.unitPrice ?? it.rate ?? it.price),
      discountAmount: calc.discountAmount,
      taxableAmount: calc.taxable,
      cgstRate: calc.cgstRate,
      sgstRate: calc.sgstRate,
      utgstRate: calc.utgstRate,
      igstRate: calc.igstRate,
      cgstAmount: calc.cgstAmount,
      sgstAmount: calc.sgstAmount,
      utgstAmount: calc.utgstAmount,
      igstAmount: calc.igstAmount,
      cessAmount: calc.cessAmount,
      lineTotal: calc.lineTotal,
      taxRate: num(it.gstRate ?? it.taxRate),
      gstRate: num(it.gstRate ?? it.taxRate),
    };
  });

  const filled = items.filter(
    (it) => (it.itemName || "").trim() || it.productId,
  );

  let taxable = 0;
  let discount = 0;
  let cgst = 0;
  let sgst = 0;
  let utgst = 0;
  let igst = 0;
  let cess = 0;
  let totalQty = 0;

  for (const it of filled) {
    taxable += num(it.taxableAmount);
    discount += num(it.discountAmount);
    cgst += num(it.cgstAmount);
    sgst += num(it.sgstAmount);
    utgst += num(it.utgstAmount);
    igst += num(it.igstAmount);
    cess += num(it.cessAmount);
    totalQty += num(it.quantity) + num(it.freeQuantity);
  }

  taxable = Math.round(taxable * 100) / 100;
  discount = Math.round(discount * 100) / 100;
  cgst = Math.round(cgst * 100) / 100;
  sgst = Math.round(sgst * 100) / 100;
  utgst = Math.round(utgst * 100) / 100;
  igst = Math.round(igst * 100) / 100;
  cess = Math.round(cess * 100) / 100;

  // UTGST is parallel to SGST for grand total
  const rawTotal = taxable + cgst + sgst + utgst + igst + cess;
  let roundOff = 0;
  let grandTotal = Math.round(rawTotal * 100) / 100;

  if (roundOffEnabled) {
    const rounded = Math.round(rawTotal);
    roundOff = Math.round((rounded - rawTotal) * 100) / 100;
    grandTotal = rounded;
  }

  return {
    ...values,
    items,
    totalItems: filled.length,
    totalQuantity: Math.round(totalQty * 1000) / 1000,
    taxableAmount: taxable,
    discountAmount: discount,
    cgstAmount: cgst,
    // Backend has no utgstAmount column yet — fold UTGST into sgst for payload safety
    sgstAmount: Math.round((sgst + utgst) * 100) / 100,
    igstAmount: igst,
    cessAmount: cess,
    roundOffAmount: roundOff,
    grandTotal,
  };
}

function mapItemToPayload(
  item: DeliveryChallanItemFormValues,
  lineNumber: number,
  taxType: TaxType,
): CreateDeliveryChallanItem {
  const calc = calcLine(item, taxType);
  // Optional text → ""; optional dates → omit if empty (never "" / Invalid Date)
  const expiryDate = optionalDateYmd(item.expiryDate);

  const payload: CreateDeliveryChallanItem = {
    productId: item.productId || `manual-${lineNumber}`,
    variantId: item.variantId ? String(item.variantId) : "",
    itemCode: item.itemCode || item.itemName?.slice(0, 20) || `ITEM-${lineNumber}`,
    itemName: item.itemName || "",
    description: emptyToStr(item.description),
    hsnSacCode: emptyToStr(item.hsnSacCode),
    unitCode: emptyToStr(item.unitCode || item.unit),
    unitName: item.unitName || item.unit || "NOS",
    quantity: num(item.quantity),
    freeQuantity: num(item.freeQuantity),
    mrp: item.mrp != null ? num(item.mrp) : null,
    unitPrice: num(item.unitPrice ?? item.rate ?? item.price),
    discountAmount: calc.discountAmount,
    taxableAmount: calc.taxable,
    gstRate: num(item.gstRate ?? item.taxRate),
    cgstRate: calc.cgstRate,
    cgstAmount: calc.cgstAmount,
    // Backend has no UTGST columns yet — map UTGST into SGST fields for storage
    sgstRate: calc.sgstRate || calc.utgstRate,
    sgstAmount: Math.round((calc.sgstAmount + calc.utgstAmount) * 100) / 100,
    igstRate: calc.igstRate,
    igstAmount: calc.igstAmount,
    cessRate: num(item.cessRate),
    cessAmount: calc.cessAmount,
    lineTotal: calc.lineTotal,
    batchNumber: emptyToStr(item.batchNumber),
    serialNumber: emptyToStr(item.serialNumber),
    isTaxInclusive: !!item.isTaxInclusive,
    remarks: emptyToStr(item.remarks),
    lineNumber,
  };

  // Only attach when valid YYYY-MM-DD — backend z.coerce.date() rejects "" / Invalid Date
  if (expiryDate) {
    payload.expiryDate = expiryDate;
  }

  return payload;
}

export function sanitizeCreatePayload(
  values: DeliveryChallanFormValues,
): CreateDeliveryChallanPayload {
  const taxType = (values.taxType ||
    resolveTaxType(values.fromStateCode, values.toStateCode)) as TaxType;
  const withTotals = applyTotalsToValues(values);

  const items = (withTotals.items || [])
    .filter((it) => (it.itemName || "").trim() || it.productId)
    .map((it, idx) => mapItemToPayload(it, idx + 1, taxType));

  if (items.length === 0) {
    throw new Error("At least one item is required");
  }

  const financialYear =
    (values.financialYear || "").trim() ||
    resolveFinancialYear(values.challanDate);

  const challanNumber =
    (values.challanNumber || "").trim() ||
    generateChallanNumber(financialYear);

  // Ensure valid YYYY-MM-DD for backend z.coerce.date()
  let challanDate = (values.challanDate || "").trim();
  if (!challanDate) {
    challanDate = new Date().toISOString().slice(0, 10);
  }
  const d = new Date(challanDate);
  if (Number.isNaN(d.getTime())) {
    challanDate = new Date().toISOString().slice(0, 10);
  } else {
    challanDate = d.toISOString().slice(0, 10);
  }

  const challanType = (values.challanType ||
    "OUTWARD") as CreateDeliveryChallanPayload["challanType"];
  const deliveryReason = (values.deliveryReason ||
    "DELIVERY") as CreateDeliveryChallanPayload["deliveryReason"];
  const fromLocationType = (values.fromLocationType ||
    "BRANCH") as CreateDeliveryChallanPayload["fromLocationType"];
  const toLocationType = (values.toLocationType ||
    "CUSTOMER") as CreateDeliveryChallanPayload["toLocationType"];

  const fromLocationName =
    (values.fromLocationName || "").trim() || "Source";
  const toLocationName =
    (values.toLocationName || "").trim() || "Destination";

  // Omit when empty/invalid — same rule as item expiryDate
  const expectedDeliveryDate = optionalDateYmd(values.expectedDeliveryDate);

  return {
    challanNumber,
    challanDate,
    financialYear,
    challanType,
    deliveryReason,

    fromLocationType,
    fromLocationName,
    toLocationType,
    toLocationName,

    customerId: emptyToNull(values.customerId) ?? undefined,
    consigneeName: emptyToNull(values.consigneeName) ?? undefined,
    consigneeCompanyName:
      emptyToNull(values.consigneeCompanyName) ?? undefined,
    consigneeGSTIN: emptyToNull(values.consigneeGSTIN) ?? undefined,
    consigneePAN: emptyToNull(values.consigneePAN) ?? undefined,
    consigneePhone: emptyToNull(values.consigneePhone) ?? undefined,
    consigneeEmail: emptyToNull(values.consigneeEmail) ?? undefined,

    consignerLegalName:
      emptyToNull(values.consignerLegalName) ?? undefined,
    consignerTradeName:
      emptyToNull(values.consignerTradeName) ?? undefined,
    consignerGSTIN: emptyToNull(values.consignerGSTIN) ?? undefined,
    consignerPAN: emptyToNull(values.consignerPAN) ?? undefined,
    consignerPhone: emptyToNull(values.consignerPhone) ?? undefined,
    consignerEmail: emptyToNull(values.consignerEmail) ?? undefined,

    fromAddressLine1: emptyToNull(values.fromAddressLine1) ?? undefined,
    fromAddressLine2: emptyToNull(values.fromAddressLine2) ?? undefined,
    fromCity: emptyToNull(values.fromCity) ?? undefined,
    fromState: emptyToNull(values.fromState) ?? undefined,
    fromStateCode: emptyToNull(values.fromStateCode) ?? undefined,
    fromPincode: emptyToNull(values.fromPincode) ?? undefined,
    fromCountry: values.fromCountry || "India",

    toAddressLine1: emptyToNull(values.toAddressLine1) ?? undefined,
    toAddressLine2: emptyToNull(values.toAddressLine2) ?? undefined,
    toCity: emptyToNull(values.toCity) ?? undefined,
    toState: emptyToNull(values.toState) ?? undefined,
    toStateCode: emptyToNull(values.toStateCode) ?? undefined,
    toPincode: emptyToNull(values.toPincode) ?? undefined,
    toCountry: values.toCountry || "India",

    transporterName: emptyToNull(values.transporterName) ?? undefined,
    transporterGSTIN: emptyToNull(values.transporterGSTIN) ?? undefined,
    transporterId: emptyToNull(values.transporterId) ?? undefined,
    vehicleNumber: emptyToNull(values.vehicleNumber) ?? undefined,
    transportMode: (values.transportMode ||
      undefined) as CreateDeliveryChallanPayload["transportMode"],
    lrNumber: emptyToNull(values.lrNumber) ?? undefined,
    eWayBillNumber: emptyToNull(values.eWayBillNumber) ?? undefined,
    expectedDeliveryDate,

    remarks: emptyToNull(values.remarks) ?? undefined,
    termsAndConditions:
      emptyToNull(values.termsAndConditions) ?? undefined,

    items,
  };
}

export function sanitizeUpdatePayload(
  values: DeliveryChallanFormValues,
): UpdateDeliveryChallanPayload {
  return sanitizeCreatePayload(values);
}