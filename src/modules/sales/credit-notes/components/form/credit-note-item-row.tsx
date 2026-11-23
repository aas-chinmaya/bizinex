"use client";

import { useEffect, useMemo } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import type { CreditNoteFormValues } from "../../types/credit-note-form.types";
import type { TaxType } from "../../types/credit-note.types";
import {
  calcLine,
  formatINR,
  sanitizePlainText,
} from "../../utils/credit-note.utils";
import {
  SalesRowAddButton,
  SalesRowRemoveButton,
} from "@/modules/sales/shared/components/ui/sales-table";
import type { InvoiceLineOption } from "./credit-note-items-section";

interface Props {
  index: number;
  onRemove: () => void;
  onAdd: () => void;
  canRemove: boolean;
  isLast: boolean;
  taxType: TaxType;
  searchOpenIndex: number | null;
  onSearchOpenChange: (index: number | null) => void;
  /** Only items from the selected sales invoice */
  invoiceItems?: InvoiceLineOption[];
  hasInvoice?: boolean;
}

const MAX_QTY = 1_00_000;
const MAX_PRICE = 10_00_00_000;

const cell =
  "h-8 w-full min-w-0 rounded border border-slate-200 bg-white px-1.5 text-xs text-slate-800 outline-none placeholder:text-slate-400 focus:border-primary focus:ring-1 focus:ring-primary/25";

export function CreditNoteItemRow({
  index,
  onRemove,
  onAdd,
  canRemove,
  isLast,
  taxType,
  invoiceItems = [],
  hasInvoice = false,
}: Props) {
  const { setValue, control } = useFormContext<CreditNoteFormValues>();
  const isInter = taxType === "INTER_STATE";
  const prefix = `items.${index}` as const;

  const quantity = useWatch({ control, name: `${prefix}.quantity` }) ?? 0;
  const rate = useWatch({ control, name: `${prefix}.rate` }) ?? 0;
  const price = useWatch({ control, name: `${prefix}.price` });
  const discount = useWatch({ control, name: `${prefix}.discount` }) ?? 0;
  const discountType =
    useWatch({ control, name: `${prefix}.discountType` }) ?? "PERCENTAGE";
  const taxRate = useWatch({ control, name: `${prefix}.taxRate` }) ?? 0;
  const itemName = useWatch({ control, name: `${prefix}.itemName` }) ?? "";
  const productId =
    (useWatch({ control, name: `${prefix}.productId` }) as string) || "";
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
    setValue(`${prefix}.productId`, "", {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue(`${prefix}.itemName`, "", { shouldDirty: true });
    setValue(`${prefix}.itemCode`, undefined, { shouldDirty: true });
    setValue(`${prefix}.description`, undefined, { shouldDirty: true });
    setValue(`${prefix}.hsnSacCode`, undefined, { shouldDirty: true });
    setValue(`${prefix}.rate`, 0, { shouldDirty: true });
    setValue(`${prefix}.price`, 0, { shouldDirty: true });
    setValue(`${prefix}.unitPrice`, 0, { shouldDirty: true });
    setValue(`${prefix}.quantity`, 1, { shouldDirty: true });
    setValue(`${prefix}.unit`, "PCS", { shouldDirty: true });
    setValue(`${prefix}.taxRate`, 18, { shouldDirty: true });
    setValue(`${prefix}.gstRate`, 18, { shouldDirty: true });
    setValue(`${prefix}.discount`, 0, { shouldDirty: true });
    setValue(`${prefix}.discountValue`, 0, { shouldDirty: true });
    setValue(`${prefix}.stockAvailable`, null, { shouldDirty: true });
  };

  const applyInvoiceLine = (lineOpt: InvoiceLineOption | null) => {
    if (!lineOpt) {
      clearLine();
      return;
    }
    const name = sanitizePlainText(lineOpt.itemName, 200);
    setValue(`${prefix}.productId`, lineOpt.productId, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue(`${prefix}.itemName`, name, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue(
      `${prefix}.itemCode`,
      sanitizePlainText(lineOpt.itemCode || "", 50) || undefined,
      { shouldDirty: true },
    );
    setValue(
      `${prefix}.description`,
      lineOpt.description
        ? sanitizePlainText(lineOpt.description, 500) || undefined
        : undefined,
      { shouldDirty: true },
    );
    setValue(
      `${prefix}.hsnSacCode`,
      sanitizePlainText(lineOpt.hsnSacCode || "NA", 12) || "NA",
      { shouldDirty: true },
    );
    setValue(
      `${prefix}.unit`,
      sanitizePlainText(lineOpt.unit || "PCS", 20) || "PCS",
      { shouldDirty: true },
    );
    setValue(`${prefix}.classification`, lineOpt.classification || "GOODS", {
      shouldDirty: true,
    });

    const nextRate = Number(lineOpt.unitPrice) || 0;
    setValue(`${prefix}.rate`, nextRate, { shouldDirty: true });
    setValue(`${prefix}.price`, nextRate, { shouldDirty: true });
    setValue(`${prefix}.unitPrice`, nextRate, { shouldDirty: true });

    const tax = Number(lineOpt.gstRate) || 18;
    setValue(`${prefix}.taxRate`, tax, { shouldDirty: true });
    setValue(`${prefix}.gstRate`, tax, { shouldDirty: true });

    const maxQty = Math.max(Number(lineOpt.quantity) || 0, 0);
    setValue(`${prefix}.stockAvailable`, maxQty > 0 ? maxQty : null, {
      shouldDirty: true,
    });
    const nextQty = Math.min(
      Math.max(Number(quantity) || 1, 1),
      maxQty > 0 ? maxQty : MAX_QTY,
    );
    setValue(`${prefix}.quantity`, nextQty, { shouldDirty: true });
  };

  const onSelectInvoiceProduct = (id: string) => {
    if (!id) {
      clearLine();
      return;
    }
    const found = invoiceItems.find((it) => it.productId === id) || null;
    applyInvoiceLine(found);
  };

  const setSafeText = (
    field: "itemName" | "hsnSacCode" | "description",
    raw: string,
    max: number,
  ) => {
    setValue(`${prefix}.${field}`, sanitizePlainText(raw, max), {
      shouldDirty: true,
    });
  };

  const num = (field: "quantity" | "price" | "discount", raw: string) => {
    let v = Number(raw);
    if (Number.isNaN(v) || v < 0) v = 0;
    if (field === "quantity") {
      setValue(`${prefix}.quantity`, Math.min(v, qtyCap), {
        shouldDirty: true,
      });
      return;
    }
    if (field === "price") {
      v = Math.min(v, MAX_PRICE);
      setValue(`${prefix}.rate`, v, { shouldDirty: true });
      setValue(`${prefix}.price`, v, { shouldDirty: true });
      setValue(`${prefix}.unitPrice`, v, { shouldDirty: true });
      return;
    }
    const maxDisc =
      discountType === "PERCENTAGE"
        ? 100
        : Math.min(MAX_PRICE, unitPrice * (Number(quantity) || 0) || MAX_PRICE);
    const d = Math.min(v, maxDisc);
    setValue(`${prefix}.discount`, d, { shouldDirty: true });
    setValue(`${prefix}.discountValue`, d, { shouldDirty: true });
  };

  const taxCell = isInter ? (
    <span className="text-[10px] tabular-nums text-slate-600">
      {Number(taxRate) || 0}% · {formatINR(line.igstAmount)}
    </span>
  ) : (
    <span className="text-[10px] tabular-nums text-slate-600">
      {(Number(taxRate) || 0) / 2}%+{(Number(taxRate) || 0) / 2}% ·{" "}
      {formatINR(line.cgstAmount + line.sgstAmount)}
    </span>
  );

  const productSelect = (
    <select
      className={`${cell} ${!hasInvoice ? "bg-slate-50 text-slate-400" : ""}`}
      disabled={!hasInvoice || invoiceItems.length === 0}
      value={productId || ""}
      onChange={(e) => onSelectInvoiceProduct(e.target.value)}
      aria-label="Select item from invoice"
    >
      <option value="">
        {!hasInvoice
          ? "Select invoice first"
          : invoiceItems.length === 0
            ? "No items on invoice"
            : "Select item from invoice…"}
      </option>
      {invoiceItems.map((it) => (
        <option key={it.productId} value={it.productId}>
          {it.itemName}
          {it.quantity != null ? ` (Qty: ${it.quantity})` : ""}
        </option>
      ))}
    </select>
  );

  const actions = (
    <div className="flex items-center gap-1">
      {isLast ? <SalesRowAddButton onClick={onAdd} /> : null}
      {canRemove ? <SalesRowRemoveButton onClick={onRemove} /> : null}
    </div>
  );

  return (
    <div className="relative z-0 border-b border-slate-100 last:border-b-0">
      <div className="hidden lg:grid lg:grid-cols-[2rem_minmax(0,30%)_1fr_1fr_0.7fr_1.1fr_0.9fr_1.3fr_1.2fr] lg:gap-x-1.5 lg:gap-y-1 lg:px-2 lg:py-2">
        <div className="row-span-2 flex items-start justify-center pt-2 text-xs text-slate-400">
          {index + 1}
        </div>

        <div className="relative min-w-0">{productSelect}</div>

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

        <div className="col-start-3" />
        <div />
        <div />
        <div />
        <div />
        <div />
        <div className="flex items-center justify-end gap-1.5">{actions}</div>
      </div>

      <div className="space-y-2.5 px-3 py-3 lg:hidden">
        <div className="flex gap-2">
          <span className="mt-2 w-5 shrink-0 text-center text-[11px] text-slate-400">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1 space-y-1.5">
            {productSelect}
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
