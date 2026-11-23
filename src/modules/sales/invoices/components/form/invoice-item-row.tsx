
"use client";

import { useEffect, useMemo } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import type { InvoiceFormValues } from "../../types/invoice-form.types";
import type { TaxType } from "../../types/invoice.types";
import {
  calcLine,
  formatINR,
  resolveInventoryFields,
  sanitizePlainText,
} from "../../utils/invoice-form.utils";
import ItemSearchSelect, {
  type SelectedItem,
} from "@/modules/sales/shared/components/item-search-select";
import {
  SalesRowAddButton,
  SalesRowRemoveButton,
} from "@/modules/sales/shared/components/ui/sales-table";

interface Props {
  index: number;
  onRemove: () => void;
  onAdd: () => void;
  canRemove: boolean;
  isLast: boolean;
  taxType: TaxType;
  searchOpenIndex: number | null;
  onSearchOpenChange: (index: number | null) => void;
}

const MAX_QTY = 1_00_000;
const MAX_PRICE = 10_00_00_000;

/** Product: inventory[0].sellingPrice | Service: serviceCharge */
function resolveCatalogPrice(item: unknown): number {
  if (!item || typeof item !== "object") return 0;
  const r = item as Record<string, unknown>;
  const isService =
    r.serviceCharge != null ||
    !!r.serviceName ||
    !!r.serviceCode ||
    String(r.classification || r.type || "")
      .toUpperCase()
      .includes("SERVICE");
  if (isService) {
    return Number(r.serviceCharge ?? r.rate ?? r.price ?? 0) || 0;
  }
  const inv = Array.isArray(r.inventory) ? r.inventory[0] : null;
  if (inv && typeof inv === "object") {
    const sp = (inv as Record<string, unknown>).sellingPrice;
    if (sp != null && sp !== "") return Number(sp) || 0;
  }
  return (
    Number(
      r.sellingPrice ?? r.unitPrice ?? r.rate ?? r.price ?? 0,
    ) || 0
  );
}

function resolveCatalogTaxRate(item: unknown): number {
  if (!item || typeof item !== "object") return 18;
  const r = item as Record<string, unknown>;
  const tax = r.tax;
  if (tax && typeof tax === "object") {
    const g = (tax as Record<string, unknown>).gstRate;
    if (g != null) return Number(g) || 18;
  }
  return Number(r.gstRate ?? r.taxRate ?? 18) || 18;
}


const cell =
  "h-8 w-full min-w-0 rounded border border-slate-200 bg-white px-1.5 text-xs text-slate-800 outline-none placeholder:text-slate-400 focus:border-primary focus:ring-1 focus:ring-primary/25";

export function InvoiceItemRow({
  index,
  onRemove,
  onAdd,
  canRemove,
  isLast,
  taxType,
  searchOpenIndex,
  onSearchOpenChange,
}: Props) {
  const { setValue, control } = useFormContext<InvoiceFormValues>();
  const isInter = taxType === "INTER_STATE";
  const prefix = `items.${index}` as const;
  const isSearchOpen = searchOpenIndex === index;

  const quantity = useWatch({ control, name: `${prefix}.quantity` }) ?? 0;
  const rate = useWatch({ control, name: `${prefix}.rate` }) ?? 0;
  const price = useWatch({ control, name: `${prefix}.price` });
  const discount = useWatch({ control, name: `${prefix}.discount` }) ?? 0;
  const discountType =
    useWatch({ control, name: `${prefix}.discountType` }) ?? "PERCENTAGE";
  const taxRate = useWatch({ control, name: `${prefix}.taxRate` }) ?? 0;
  const itemName = useWatch({ control, name: `${prefix}.itemName` }) ?? "";
  const unit = useWatch({ control, name: `${prefix}.unit` }) ?? "PCS";
  const description =
    useWatch({ control, name: `${prefix}.description` }) ?? "";
  const hsnSacCode = useWatch({ control, name: `${prefix}.hsnSacCode` }) ?? "";
  const stockAvailable = useWatch({
    control,
    name: `${prefix}.stockAvailable`,
  }) as number | null | undefined;

  const unitPrice =
    price != null && Number(price) > 0 ? Number(price) : Number(rate) || 0;

  const qtyCap =
    stockAvailable != null && stockAvailable >= 0
      ? Math.min(MAX_QTY, stockAvailable)
      : MAX_QTY;

  const line = useMemo(
    () =>
      calcLine(
        {
          quantity: Number(quantity) || 0,
          rate: unitPrice,
          price: unitPrice,
          discount: Number(discount) || 0,
          discountType: discountType as "PERCENTAGE" | "FIXED",
          taxRate: Number(taxRate) || 0,
        },
        taxType,
      ),
    [quantity, unitPrice, discount, discountType, taxRate, taxType],
  );

  useEffect(() => {
    setValue(`${prefix}.amount`, line.taxable, { shouldDirty: false });
    setValue(`${prefix}.total`, line.total, { shouldDirty: false });
    setValue(`${prefix}.taxAmount`, line.taxAmount, { shouldDirty: false });
    setValue(`${prefix}.cgstRate`, line.cgstRate, { shouldDirty: false });
    setValue(`${prefix}.cgstAmount`, line.cgstAmount, { shouldDirty: false });
    setValue(`${prefix}.sgstRate`, line.sgstRate, { shouldDirty: false });
    setValue(`${prefix}.sgstAmount`, line.sgstAmount, { shouldDirty: false });
    setValue(`${prefix}.igstRate`, line.igstRate, { shouldDirty: false });
    setValue(`${prefix}.igstAmount`, line.igstAmount, { shouldDirty: false });
  }, [line, prefix, setValue]);

  useEffect(() => {
    if (stockAvailable != null && Number(quantity) > stockAvailable) {
      setValue(`${prefix}.quantity`, Math.max(0, stockAvailable), {
        shouldDirty: true,
      });
    }
  }, [stockAvailable, quantity, prefix, setValue]);


  const clearLine = () => {
    setValue(`${prefix}.itemId`, null, { shouldDirty: true });
    setValue(`${prefix}.itemName`, "", { shouldDirty: true });
    setValue(`${prefix}.description`, undefined, { shouldDirty: true });
    setValue(`${prefix}.hsnSacCode`, undefined, { shouldDirty: true });
    setValue(`${prefix}.rate`, 0, { shouldDirty: true });
    setValue(`${prefix}.price`, 0, { shouldDirty: true });
    setValue(`${prefix}.quantity`, 1, { shouldDirty: true });
    setValue(`${prefix}.unit`, "PCS", { shouldDirty: true });
    setValue(`${prefix}.taxRate`, 18, { shouldDirty: true });
    setValue(`${prefix}.discount`, 0, { shouldDirty: true });
    setValue(`${prefix}.discountValue`, 0, { shouldDirty: true });
    setValue(`${prefix}.stockAvailable`, null, { shouldDirty: true });
    // Optional inventory fields — clear so payload does not send stale values
    setValue(`${prefix}.batchNumber`, null, { shouldDirty: true });
    setValue(`${prefix}.batchId`, null, { shouldDirty: true });
    setValue(`${prefix}.freeQuantity`, null, { shouldDirty: true });
    setValue(`${prefix}.variantId`, null, { shouldDirty: true });
  };

  const applyItem = (item: SelectedItem | null) => {
    if (!item) {
      clearLine();
      return;
    }
    const anyItem = item as unknown as Record<string, unknown>;
    const name = sanitizePlainText(item.name, 200);
    setValue(`${prefix}.itemId`, item.id, { shouldDirty: true });
    setValue(`${prefix}.productId`, item.id, { shouldDirty: true });
    setValue(`${prefix}.itemName`, name, { shouldDirty: true });
    setValue(`${prefix}.productName`, name, { shouldDirty: true });
    setValue(
      `${prefix}.itemCode`,
      sanitizePlainText(
        String(anyItem.itemCode ?? anyItem.sku ?? anyItem.code ?? item.id ?? ""),
        50,
      ) || "NA",
      { shouldDirty: true },
    );
    setValue(
      `${prefix}.classification`,
      String(anyItem.classification || anyItem.type || "GOODS")
        .toUpperCase()
        .includes("SERVICE")
        ? "SERVICES"
        : "GOODS",
      { shouldDirty: true },
    );
    setValue(
      `${prefix}.description`,
      item.description
        ? sanitizePlainText(item.description, 500) || undefined
        : undefined,
      { shouldDirty: true },
    );
    const hsnClean = sanitizePlainText(
      String(
        anyItem.hsnSacCode ??
          anyItem.hsnSac ??
          anyItem.hsn ??
          anyItem.hsnCode ??
          anyItem.sac ??
          anyItem.sacCode ??
          "",
      ),
      12,
    ).replace(/[^0-9A-Za-z]/g, "");
    setValue(`${prefix}.hsnSacCode`, hsnClean || "NA", {
      shouldDirty: true,
      shouldValidate: true,
    });
    const nextRate = resolveCatalogPrice(item);
    setValue(`${prefix}.rate`, nextRate, { shouldDirty: true });
    setValue(`${prefix}.price`, nextRate, { shouldDirty: true });
    setValue(
      `${prefix}.unit`,
      sanitizePlainText(item.unit || "PCS", 20) || "PCS",
      { shouldDirty: true },
    );
    const tax = resolveCatalogTaxRate(item);
    setValue(`${prefix}.taxRate`, tax, { shouldDirty: true });
    setValue(`${prefix}.gstRate`, tax, { shouldDirty: true });
    if (item.cgstRate != null) {
      setValue(`${prefix}.cgstRate`, Number(item.cgstRate) || 0, {
        shouldDirty: true,
      });
    }
    if (item.sgstRate != null) {
      setValue(`${prefix}.sgstRate`, Number(item.sgstRate) || 0, {
        shouldDirty: true,
      });
    }
    if (item.igstRate != null) {
      setValue(`${prefix}.igstRate`, Number(item.igstRate) || 0, {
        shouldDirty: true,
      });
    }
    setValue(
      `${prefix}.stockAvailable`,
      item.stock != null ? item.stock : null,
      { shouldDirty: true },
    );
    const nextQty = Math.min(
      Math.max(Number(quantity) || 1, 1),
      item.stock != null && item.stock >= 0 ? item.stock : MAX_QTY,
    );
    setValue(`${prefix}.quantity`, nextQty, { shouldDirty: true });

    // Optional inventory fields (products only; services -> all null -> not sent).
    // batchId/batchNumber from fifoBatches[], variantId from inventory[],
    // freeQuantity from that batch's purchase entry.
    const inv = resolveInventoryFields(item);
    if (process.env.NODE_ENV !== "production") {
      // Debug: shows exactly what the row received and what was resolved.
      // eslint-disable-next-line no-console
      console.log("[invoice] selected item ->", item, "resolved inventory ->", inv);
    }
    setValue(`${prefix}.variantId`, inv.variantId, { shouldDirty: true });
    setValue(`${prefix}.batchNumber`, inv.batchNumber, { shouldDirty: true });
    setValue(`${prefix}.batchId`, inv.batchId, { shouldDirty: true });
    setValue(`${prefix}.freeQuantity`, inv.freeQuantity, { shouldDirty: true });

    onSearchOpenChange(null);
  };

  const num = (field: "quantity" | "price" | "discount", raw: string) => {
    let v = Number(raw);
    if (Number.isNaN(v) || v < 0) v = 0;
    if (field === "quantity") {
      setValue(`${prefix}.quantity`, Math.min(v, qtyCap), { shouldDirty: true });
      return;
    }
    if (field === "price") {
      v = Math.min(v, MAX_PRICE);
      setValue(`${prefix}.rate`, v, { shouldDirty: true });
      setValue(`${prefix}.price`, v, { shouldDirty: true });
      return;
    }
    const maxDisc =
      discountType === "PERCENTAGE"
        ? 100
        : Math.min(MAX_PRICE, unitPrice * (Number(quantity) || 0) || MAX_PRICE);
    const d = Math.min(v, maxDisc);
    // Keep both aliases in sync (form + payload use discountValue)
    setValue(`${prefix}.discount`, d, { shouldDirty: true });
    setValue(`${prefix}.discountValue`, d, { shouldDirty: true });
  };

  const setSafeText = (
    field: "itemName" | "description" | "hsnSacCode",
    raw: string,
    max: number,
  ) => {
    let clean = sanitizePlainText(raw, max);
    if (field === "hsnSacCode") {
      clean = clean.replace(/[^0-9A-Za-z]/g, "").slice(0, 12);
    }
    setValue(
      `${prefix}.${field}`,
      field === "itemName" ? clean : clean || undefined,
      { shouldDirty: true },
    );
  };

  const taxCell = itemName ? (
    isInter ? (
      <div className="text-[10px] leading-tight text-slate-600">
        <div className="font-medium text-slate-700">
          IGST {line.igstRate || 0}%
        </div>
        <div className="tabular-nums">{formatINR(line.igstAmount)}</div>
      </div>
    ) : (
      <div className="space-y-0.5 text-[10px] leading-tight text-slate-600">
        <div>
          <span className="font-medium text-slate-700">
            CGST {line.cgstRate || 0}%
          </span>{" "}
          <span className="tabular-nums">{formatINR(line.cgstAmount)}</span>
        </div>
        <div>
          <span className="font-medium text-slate-700">
            SGST {line.sgstRate || 0}%
          </span>{" "}
          <span className="tabular-nums">{formatINR(line.sgstAmount)}</span>
        </div>
      </div>
    )
  ) : (
    <span className="text-[10px] text-slate-400">—</span>
  );

  const actions = (
    <div className="flex items-center gap-1">
      {isLast ? <SalesRowAddButton onClick={onAdd} /> : null}
      {canRemove ? <SalesRowRemoveButton onClick={onRemove} /> : null}
    </div>
  );

  return (
    <div
      className={`relative border-b border-slate-100 last:border-b-0 ${
        isSearchOpen ? "z-50" : "z-0"
      }`}
      style={{ isolation: isSearchOpen ? "auto" : "isolate" }}
    >
      {/* ===== Desktop: product col 2 rows; total + icons on 2nd row ===== */}
      <div className="hidden lg:grid lg:grid-cols-[2rem_minmax(0,30%)_1fr_1fr_0.7fr_1.1fr_0.9fr_1.3fr_1.2fr] lg:gap-x-1.5 lg:gap-y-1 lg:px-2 lg:py-2">
        {/* Sr — spans both rows */}
        <div className="row-span-2 flex items-start justify-center pt-2 text-xs text-slate-400">
          {index + 1}
        </div>

        {/* Product name (row 1) */}
        <div className="relative min-w-0">
          <ItemSearchSelect
            value={itemName}
            onSelect={applyItem}
            showStock={true}
            onQueryChange={(q) => setSafeText("itemName", q, 200)}
            onOpenChange={(open) => onSearchOpenChange(open ? index : null)}
            placeholder="Enter product name"
          />
        </div>

        {/* Row-1 fields: HSN Qty UOM Price Disc Tax Total(placeholder align) */}
        <div>
          <input
            value={hsnSacCode || ""}
            maxLength={12}
            placeholder="HSN/SAC"
            onChange={(e) => setSafeText("hsnSacCode", e.target.value, 12)}
            className={`${cell} text-center`}
          />
        </div>
        <div>
          <input
            type="number"
            min={0}
            max={qtyCap}
            inputMode="decimal"
            className={`${cell} text-center tabular-nums`}
            value={quantity || ""}
            placeholder="Qty"
            onChange={(e) => num("quantity", e.target.value)}
          />
        </div>
        <div className="flex h-8 items-center justify-center">
          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
            {itemName ? unit || "PCS" : "UOM"}
          </span>
        </div>
        <div>
          <input
            type="number"
            min={0}
            max={MAX_PRICE}
            inputMode="decimal"
            className={`${cell} text-right tabular-nums`}
            value={unitPrice || ""}
            placeholder="0"
            onChange={(e) => num("price", e.target.value)}
          />
        </div>
        <div>
          <input
            type="number"
            min={0}
            inputMode="decimal"
            className={`${cell} text-center tabular-nums`}
            value={discount || ""}
            placeholder="0"
            onChange={(e) => num("discount", e.target.value)}
          />
        </div>
        <div className="flex items-center justify-center">{taxCell}</div>
        <div className="flex h-8 items-center justify-end">
          <span className="text-xs font-semibold tabular-nums text-slate-800">
            {itemName ? formatINR(line.total) : "—"}
          </span>
        </div>

        {/* Product note (row 2) — same product column */}
        <div className="min-w-0">
          <textarea
            rows={2}
            maxLength={500}
            placeholder="Item note…"
            value={description || ""}
            onChange={(e) => setSafeText("description", e.target.value, 500)}
            className="w-full resize-none rounded border-0 bg-amber-50 px-2 py-1 text-[11px] leading-snug text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-300"
          />
        </div>

        {/* Row-2: stock hint under qty, empty fillers, actions at end */}
        <div className="col-start-3" />
        <div className="text-center text-[9px] text-slate-400">
          {stockAvailable != null ? `Stock ${stockAvailable}` : null}
        </div>
        <div />
        <div />
        <div />
        <div />
        <div className="flex items-center justify-end gap-1.5">
          {actions}
        </div>
      </div>

      {/* ===== Mobile / tablet ===== */}
      <div className="space-y-2.5 px-3 py-3 lg:hidden">
        <div className="flex gap-2">
          <span className="mt-2 w-5 shrink-0 text-center text-[11px] text-slate-400">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1 space-y-1.5">
            <ItemSearchSelect
              value={itemName}
              onSelect={applyItem}
            showStock={true}
              onQueryChange={(q) => setSafeText("itemName", q, 200)}
              onOpenChange={(open) => onSearchOpenChange(open ? index : null)}
              placeholder="Enter product name"
            />
            <textarea
              rows={2}
              maxLength={500}
              placeholder="Item note…"
              value={description || ""}
              onChange={(e) => setSafeText("description", e.target.value, 500)}
              className="w-full resize-none rounded border-0 bg-amber-50 px-2.5 py-1.5 text-[11px] leading-snug text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-300"
            />
          </div>
        </div>

        <div className="ml-7 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <div>
            <label className="mb-0.5 block text-[10px] font-medium uppercase text-slate-400">
              HSN / SAC
            </label>
            <input
              value={hsnSacCode || ""}
              maxLength={12}
              placeholder="—"
              onChange={(e) => setSafeText("hsnSacCode", e.target.value, 12)}
              className={`${cell} text-center`}
            />
          </div>
          <div>
            <label className="mb-0.5 block text-[10px] font-medium uppercase text-slate-400">
              Qty
            </label>
            <input
              type="number"
              min={0}
              max={qtyCap}
              inputMode="decimal"
              className={`${cell} text-center tabular-nums`}
              value={quantity || ""}
              placeholder="1"
              onChange={(e) => num("quantity", e.target.value)}
            />
          </div>
          <div>
            <label className="mb-0.5 block text-[10px] font-medium uppercase text-slate-400">
              UOM
            </label>
            <div className="flex h-8 items-center">
              <span className="rounded bg-slate-100 px-2 py-1 text-[10px] font-semibold uppercase text-slate-600">
                {itemName ? unit || "PCS" : "—"}
              </span>
            </div>
          </div>
          <div>
            <label className="mb-0.5 block text-[10px] font-medium uppercase text-slate-400">
              Price (₹)
            </label>
            <input
              type="number"
              min={0}
              max={MAX_PRICE}
              inputMode="decimal"
              className={`${cell} text-right tabular-nums`}
              value={unitPrice || ""}
              placeholder="0"
              onChange={(e) => num("price", e.target.value)}
            />
          </div>
          <div>
            <label className="mb-0.5 block text-[10px] font-medium uppercase text-slate-400">
              Discount
            </label>
            <input
              type="number"
              min={0}
              inputMode="decimal"
              className={`${cell} text-center tabular-nums`}
              value={discount || ""}
              placeholder="0"
              onChange={(e) => num("discount", e.target.value)}
            />
          </div>
          <div>
            <label className="mb-0.5 block text-[10px] font-medium uppercase text-slate-400">
              {isInter ? "IGST" : "CGST / SGST"}
            </label>
            <div className="min-h-8 rounded border border-slate-100 bg-slate-50 px-2 py-1">
              {taxCell}
            </div>
          </div>
        </div>

        <div className="ml-7 flex items-center justify-between border-t border-slate-50 pt-2">
          <span className="text-xs font-semibold tabular-nums text-slate-800">
            Total: {itemName ? formatINR(line.total) : "—"}
          </span>
          {actions}
        </div>
      </div>
    </div>
  );
}
