
"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { Minus, Plus } from "lucide-react";
import {
  SalesRowAddButton,
  SalesRowRemoveButton,
} from "@/modules/sales/shared/components/ui/sales-table";
import ItemSearchSelect, {
  type SelectedItem,
} from "@/modules/sales/shared/components/item-search-select";
import type { DeliveryChallanFormValues } from "../../types/delivery-challan-form.types";
import { calcLine } from "../../utils/delivery-challan-form.utils";

interface DeliveryChallanItemRowProps {
  index: number;
  onRemove: () => void;
  onAdd: () => void;
  canRemove: boolean;
  isLast: boolean;
  taxType: "INTRA_STATE" | "INTRA_UT" | "INTER_STATE";
  searchOpenIndex: number | null;
  onSearchOpenChange: (index: number | null) => void;
}

const cell =
  "h-8 w-full rounded border border-slate-200 bg-white px-2 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-300";

function formatINR(n: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(n || 0);
}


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

export function DeliveryChallanItemRow({
  index,
  onRemove,
  onAdd,
  canRemove,
  isLast,
  taxType,
  searchOpenIndex,
  onSearchOpenChange,
}: DeliveryChallanItemRowProps) {
  const { setValue, control } = useFormContext<DeliveryChallanFormValues>();
  const prefix = `items.${index}` as const;
  const isInter = taxType === "INTER_STATE";
  const isSearchOpen = searchOpenIndex === index;

  const itemName = useWatch({ control, name: `${prefix}.itemName` }) || "";
  const hsnSacCode = useWatch({ control, name: `${prefix}.hsnSacCode` }) || "";
  const quantity = useWatch({ control, name: `${prefix}.quantity` }) ?? 0;
  const unitName =
    useWatch({ control, name: `${prefix}.unitName` }) ||
    useWatch({ control, name: `${prefix}.unit` }) ||
    "NOS";
  const unitPrice =
    useWatch({ control, name: `${prefix}.unitPrice` }) ??
    useWatch({ control, name: `${prefix}.rate` }) ??
    0;
  const discountValue =
    useWatch({ control, name: `${prefix}.discountValue` }) ?? 0;
  const discountType =
    useWatch({ control, name: `${prefix}.discountType` }) || "PERCENTAGE";
  const gstRate =
    useWatch({ control, name: `${prefix}.gstRate` }) ??
    useWatch({ control, name: `${prefix}.taxRate` }) ??
    0;
  const description =
    (useWatch({ control, name: `${prefix}.description` }) as string) || "";

  const line = calcLine(
    {
      quantity,
      unitPrice,
      discountType,
      discountValue,
      gstRate,
    },
    taxType,
  );

  const clearItem = () => {
    setValue(`${prefix}.productId`, "", { shouldDirty: true });
    setValue(`${prefix}.variantId`, null, { shouldDirty: true });
    setValue(`${prefix}.itemCode`, "", { shouldDirty: true });
    setValue(`${prefix}.itemName`, "", { shouldDirty: true });
    setValue(`${prefix}.description`, null, { shouldDirty: true });
    setValue(`${prefix}.hsnSacCode`, null, { shouldDirty: true });
    setValue(`${prefix}.unitCode`, null, { shouldDirty: true });
    setValue(`${prefix}.unitName`, "NOS", { shouldDirty: true });
    setValue(`${prefix}.unit`, "NOS", { shouldDirty: true });
    setValue(`${prefix}.quantity`, 1, { shouldDirty: true });
    setValue(`${prefix}.unitPrice`, 0, { shouldDirty: true });
    setValue(`${prefix}.rate`, 0, { shouldDirty: true });
    setValue(`${prefix}.discountType`, "PERCENTAGE", { shouldDirty: true });
    setValue(`${prefix}.discountValue`, 0, { shouldDirty: true });
    setValue(`${prefix}.discountAmount`, 0, { shouldDirty: true });
    setValue(`${prefix}.gstRate`, 0, { shouldDirty: true });
    setValue(`${prefix}.taxRate`, 0, { shouldDirty: true });
    setValue(`${prefix}.taxableAmount`, 0, { shouldDirty: true });
    setValue(`${prefix}.cgstRate`, 0, { shouldDirty: true });
    setValue(`${prefix}.cgstAmount`, 0, { shouldDirty: true });
    setValue(`${prefix}.sgstRate`, 0, { shouldDirty: true });
    setValue(`${prefix}.sgstAmount`, 0, { shouldDirty: true });
    setValue(`${prefix}.igstRate`, 0, { shouldDirty: true });
    setValue(`${prefix}.igstAmount`, 0, { shouldDirty: true });
    setValue(`${prefix}.utgstRate`, 0, { shouldDirty: true });
    setValue(`${prefix}.utgstAmount`, 0, { shouldDirty: true });
    setValue(`${prefix}.cessRate`, 0, { shouldDirty: true });
    setValue(`${prefix}.cessAmount`, 0, { shouldDirty: true });
    setValue(`${prefix}.lineTotal`, 0, { shouldDirty: true });
    setValue(`${prefix}.stockAvailable`, null, { shouldDirty: true });
    setValue(`${prefix}.batchNumber`, null, { shouldDirty: true });
    setValue(`${prefix}.serialNumber`, null, { shouldDirty: true });

    
  };

  const applyItem = (item: SelectedItem | null) => {
    if (!item) {
      clearItem();
      onSearchOpenChange(null);
      return;
    }
    setValue(`${prefix}.productId`, item.id, { shouldDirty: true, shouldValidate: true });
    setValue(`${prefix}.itemName`, item.name, { shouldDirty: true, shouldValidate: true });
    setValue(
      `${prefix}.itemCode`,
      item.code || item.id?.slice(0, 12) || "",
      { shouldDirty: true },
    );
    setValue(`${prefix}.description`, item.description ?? null, {
      shouldDirty: true,
    });
    const nextRate = resolveCatalogPrice(item);
    setValue(`${prefix}.unitPrice`, nextRate, { shouldDirty: true });
    setValue(`${prefix}.rate`, nextRate, { shouldDirty: true });
    setValue(`${prefix}.unitName`, item.unit || "NOS", { shouldDirty: true });
    setValue(`${prefix}.unit`, item.unit || "NOS", { shouldDirty: true });
    setValue(`${prefix}.unitCode`, item.unitId ?? null, { shouldDirty: true });

    const tax = resolveCatalogTaxRate(item);
    setValue(`${prefix}.gstRate`, tax, { shouldDirty: true });
    setValue(`${prefix}.taxRate`, tax, { shouldDirty: true });
    setValue(`${prefix}.cgstRate`, item.cgstRate ?? tax / 2, { shouldDirty: true });
    setValue(`${prefix}.sgstRate`, item.sgstRate ?? tax / 2, { shouldDirty: true });
    setValue(`${prefix}.igstRate`, item.igstRate ?? tax, { shouldDirty: true });
    setValue(`${prefix}.utgstRate`, item.utgstRate ?? 0, { shouldDirty: true });
    setValue(`${prefix}.cessRate`, item.cessRate ?? 0, { shouldDirty: true });

    setValue(
      `${prefix}.hsnSacCode`,
      item.hsnSacCode ?? null,
      { shouldDirty: true },
    );
    setValue(
      `${prefix}.stockAvailable`,
      item.stock != null ? item.stock : null,
      { shouldDirty: true },
    );

    const nextQty = Math.max(Number(quantity) || 1, 1);
    setValue(`${prefix}.quantity`, nextQty, { shouldDirty: true });
   
   //newly added fields for batchNumber and variantId
    setValue(`${prefix}.batchNumber`, item.batchNumber ?? null, { shouldDirty: true });
setValue(`${prefix}.variantId`, item.variantId ?? null, { shouldDirty: true });
    
    onSearchOpenChange(null);
  };

  const setSafeText = (
    field: "itemName" | "hsnSacCode",
    raw: string,
    max: number,
  ) => {
    let clean = String(raw || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, max);
    if (field === "hsnSacCode") {
      clean = clean.replace(/[^0-9A-Za-z]/g, "").slice(0, 12);
    }
    setValue(`${prefix}.${field}`, clean, { shouldDirty: true });
  };

  const num = (field: "quantity" | "price" | "discount" | "gst", raw: string) => {
    let v = Number(raw);
    if (Number.isNaN(v) || v < 0) v = 0;
    if (field === "quantity") {
      setValue(`${prefix}.quantity`, v, { shouldDirty: true });
      return;
    }
    if (field === "price") {
      setValue(`${prefix}.unitPrice`, v, { shouldDirty: true });
      setValue(`${prefix}.rate`, v, { shouldDirty: true });
      return;
    }
    if (field === "gst") {
      setValue(`${prefix}.gstRate`, Math.min(v, 40), { shouldDirty: true });
      setValue(`${prefix}.taxRate`, Math.min(v, 40), { shouldDirty: true });
      return;
    }
    setValue(`${prefix}.discountValue`, v, { shouldDirty: true });
  };


  const bumpQty = (delta: number) => {
    const cur = Number(quantity) || 0;
    const next = Math.max(1, Math.min(1_00_000, cur + delta));
    setValue(`${prefix}.quantity`, next, { shouldDirty: true });
  };

  const isUt = taxType === "INTRA_UT";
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
            {isUt ? "UTGST" : "SGST"} {isUt ? (line.utgstRate || 0) : (line.sgstRate || 0)}%
          </span>{" "}
          <span className="tabular-nums">
            {formatINR(isUt ? (line.utgstAmount || 0) : (line.sgstAmount || 0))}
          </span>
        </div>
      </div>
    )
  ) : (
    <span className="text-[10px] text-slate-400">—</span>
  );

  // Add + remove always on the right side of every row
  const actions = (
    <div className="flex shrink-0 items-center justify-end gap-1">
      <SalesRowAddButton onClick={onAdd} />
      {canRemove ? (
        <SalesRowRemoveButton onClick={onRemove} />
      ) : (
        <span className="inline-flex h-8 w-8 items-center justify-center opacity-30 pointer-events-none">
          <SalesRowRemoveButton onClick={() => {}} />
        </span>
      )}
    </div>
  );

  return (
    <div
      className={`relative border-b border-slate-100 last:border-b-0 ${
        isSearchOpen ? "z-50" : "z-0"
      }`}
      style={{ isolation: isSearchOpen ? "auto" : "isolate" }}
    >
      {/* Desktop — same grid as invoice */}
      <div className="hidden lg:grid lg:grid-cols-[2rem_minmax(0,28%)_1fr_1fr_0.7fr_1fr_0.8fr_1.2fr_1.1fr_4.5rem] lg:gap-x-1.5 lg:gap-y-1 lg:px-2 lg:py-2">
        <div className="row-span-2 flex items-start justify-center pt-2 text-xs text-slate-400">
          {index + 1}
        </div>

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

        <div>
          <input
            value={hsnSacCode || ""}
            maxLength={12}
            placeholder="HSN/SAC"
            onChange={(e) => setSafeText("hsnSacCode", e.target.value, 12)}
            className={`${cell} text-center`}
          />
        </div>
        <div className="flex items-center justify-center gap-0.5">
          <button
            type="button"
            onClick={() => bumpQty(-1)}
            className="flex h-8 w-7 shrink-0 items-center justify-center rounded border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
            aria-label="Decrease quantity"
          >
            <Minus className="h-3 w-3" />
          </button>
          <input
            type="number"
            min={1}
            inputMode="decimal"
            className={`${cell} w-12 text-center tabular-nums`}
            value={quantity || ""}
            placeholder="1"
            onChange={(e) => num("quantity", e.target.value)}
          />
          <button
            type="button"
            onClick={() => bumpQty(1)}
            className="flex h-8 w-7 shrink-0 items-center justify-center rounded border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
            aria-label="Increase quantity"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>
        <div className="flex h-8 items-center justify-center">
          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
            {itemName ? unitName || "NOS" : "UOM"}
          </span>
        </div>
        <div>
          <input
            type="number"
            min={0}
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
            value={discountValue || ""}
            placeholder="0"
            onChange={(e) => num("discount", e.target.value)}
          />
        </div>
        <div className="flex items-center justify-center">{taxCell}</div>
        <div className="flex h-8 items-center justify-end text-sm font-semibold tabular-nums text-slate-800">
          {itemName ? formatINR(line.lineTotal) : "—"}
        </div>

        {/* Actions column — always far right */}
        <div className="row-span-2 flex items-start justify-end pt-1">
          {actions}
        </div>

        {/* Row 2: description under product cols */}
        <div className="col-start-2 col-end-10 flex items-center gap-2">
          <input
            value={description}
            placeholder="Description (optional)"
            onChange={(e) =>
              setValue(`${prefix}.description`, e.target.value, {
                shouldDirty: true,
              })
            }
            className={`${cell} max-w-md text-xs`}
          />
        </div>
      </div>

      {/* Mobile */}
      <div className="space-y-2 p-3 lg:hidden">
        <div className="flex items-start gap-2">
          <span className="pt-2 text-xs text-slate-400">{index + 1}</span>
          <div className="min-w-0 flex-1">
            <ItemSearchSelect
              value={itemName}
              onSelect={applyItem}
              showStock={true}
              onQueryChange={(q) => setSafeText("itemName", q, 200)}
              onOpenChange={(open) => onSearchOpenChange(open ? index : null)}
              placeholder="Enter product name"
            />
          </div>
          {actions}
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
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => bumpQty(-1)}
                className="flex h-8 w-7 shrink-0 items-center justify-center rounded border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                aria-label="Decrease quantity"
              >
                <Minus className="h-3 w-3" />
              </button>
              <input
                type="number"
                min={1}
                inputMode="decimal"
                className={`${cell} min-w-0 flex-1 text-center tabular-nums`}
                value={quantity || ""}
                placeholder="1"
                onChange={(e) => num("quantity", e.target.value)}
              />
              <button
                type="button"
                onClick={() => bumpQty(1)}
                className="flex h-8 w-7 shrink-0 items-center justify-center rounded border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                aria-label="Increase quantity"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>
          <div>
            <label className="mb-0.5 block text-[10px] font-medium uppercase text-slate-400">
              UOM
            </label>
            <div className="flex h-8 items-center">
              <span className="rounded bg-slate-100 px-2 py-1 text-[10px] font-semibold uppercase text-slate-600">
                {itemName ? unitName || "NOS" : "—"}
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
              value={discountValue || ""}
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
            Total: {itemName ? formatINR(line.lineTotal) : "—"}
          </span>
        </div>
      </div>
    </div>
  );
}
