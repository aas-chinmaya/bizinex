"use client";

import { useEffect, useState } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import type { CreditNoteFormValues } from "../../types/credit-note-form.types";
import type { TaxType } from "../../types/credit-note.types";
import {
  calcLine,
  emptyLineItem,
  formatINR,
} from "../../utils/credit-note.utils";
import { SalesDiscountToggle } from "@/modules/sales/shared/components/ui/sales-table";
import { useLazyGetInvoiceByIdQuery } from "@/modules/sales/invoices/api/invoice.api";
import { CreditNoteItemRow } from "./credit-note-item-row";

/** Normalized invoice line used by item rows */
export type InvoiceLineOption = {
  productId: string;
  itemName: string;
  itemCode?: string;
  hsnSacCode?: string;
  unit?: string;
  quantity: number;
  unitPrice: number;
  gstRate: number;
  description?: string | null;
  classification?: "GOODS" | "SERVICES";
};

function normalizeInvoiceLines(raw: unknown): InvoiceLineOption[] {
  const data = raw as Record<string, unknown> | null | undefined;
  const root =
    (data && typeof data === "object" && "data" in data
      ? (data.data as Record<string, unknown>)
      : (data as Record<string, unknown>)) || {};
  const lines =
    (root.items as unknown[]) ||
    (root.lineItems as unknown[]) ||
    (root.products as unknown[]) ||
    [];

  if (!Array.isArray(lines)) return [];

  return lines
    .map((row) => {
      const it = row as Record<string, unknown>;
      const productId = String(
        it.productId || it.id || it.itemId || "",
      ).trim();
      if (!productId) return null;
      const itemName = String(
        it.itemName || it.productName || it.name || "",
      ).trim();
      return {
        productId,
        itemName: itemName || productId,
        itemCode: String(it.itemCode || it.code || it.sku || "") || undefined,
        hsnSacCode:
          String(it.hsnSacCode || it.hsn || it.hsnSac || it.sac || "") ||
          undefined,
        unit: String(it.unit || "PCS"),
        quantity: Number(it.quantity ?? it.qty ?? 0) || 0,
        unitPrice:
          Number(it.unitPrice ?? it.rate ?? it.price ?? it.sellingPrice ?? 0) ||
          0,
        gstRate: Number(it.gstRate ?? it.taxRate ?? 18) || 18,
        description: (it.description as string) || null,
        classification: String(it.classification || it.type || "GOODS")
          .toUpperCase()
          .includes("SERVICE")
          ? ("SERVICES" as const)
          : ("GOODS" as const),
      } satisfies InvoiceLineOption;
    })
    .filter(Boolean) as InvoiceLineOption[];
}

export function CreditNoteItemsSection({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const { control, setValue } = useFormContext<CreditNoteFormValues>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const [searchOpenIndex, setSearchOpenIndex] = useState<number | null>(null);
  const [invoiceItems, setInvoiceItems] = useState<InvoiceLineOption[]>([]);
  const [loadingInvoiceItems, setLoadingInvoiceItems] = useState(false);

  const salesInvoiceId = (useWatch({ control, name: "salesInvoiceId" }) ||
    "") as string;
  const hasInvoice = Boolean(salesInvoiceId?.trim());

  const [fetchInvoice] = useLazyGetInvoiceByIdQuery();

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!salesInvoiceId?.trim()) {
        setInvoiceItems([]);
        return;
      }
      setLoadingInvoiceItems(true);
      try {
        const res = await fetchInvoice(salesInvoiceId).unwrap();
        if (cancelled) return;
        setInvoiceItems(normalizeInvoiceLines(res));
      } catch {
        if (!cancelled) setInvoiceItems([]);
      } finally {
        if (!cancelled) setLoadingInvoiceItems(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [salesInvoiceId, fetchInvoice]);

  const taxType = (useWatch({ control, name: "taxType" }) ??
    "INTRA_STATE") as TaxType;
  const isInter = taxType === "INTER_STATE";
  const items = useWatch({ control, name: "items" }) ?? [];
  const discountTypeGlobal =
    (useWatch({ control, name: "items.0.discountType" }) as
      | "PERCENTAGE"
      | "FIXED") ?? "PERCENTAGE";

  let totalQty = 0;
  let grossSum = 0;
  let discSum = 0;
  let taxSum = 0;
  let grand = 0;

  for (const it of items) {
    if (!(it?.itemName || "").trim()) continue;
    const unitPrice = Number(it.unitPrice ?? it.rate) || 0;
    const line = calcLine(
      {
        quantity: Number(it.quantity) || 0,
        unitPrice,
        rate: unitPrice,
        discount:
          Number(
            (it as { discount?: number }).discount ??
              it.discountValue ??
              it.discountAmount,
          ) || 0,
        discountType:
          (it.discountType as "PERCENTAGE" | "FIXED") || "PERCENTAGE",
        taxRate: Number(it.gstRate ?? it.taxRate) || 0,
      },
      taxType,
    );
    totalQty += Number(it.quantity) || 0;
    grossSum += line.gross;
    discSum += line.discountAmount;
    taxSum += isInter ? line.igstAmount : line.cgstAmount + line.sgstAmount;
    grand += line.total;
  }

  const setAllDiscountType = (dtype: "PERCENTAGE" | "FIXED") => {
    items.forEach((_, i) => {
      setValue(`items.${i}.discountType`, dtype, { shouldDirty: true });
    });
  };

  return (
    <div className="min-w-0">
      <div
        className={`mb-3 flex flex-wrap items-center gap-2 ${
          embedded
            ? "justify-end"
            : "justify-between border-b border-slate-100 pb-3"
        }`}
      >
        {!embedded ? (
          <h3 className="text-sm font-semibold text-slate-800">
            Product Items
          </h3>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          {hasInvoice && loadingInvoiceItems ? (
            <span className="text-[11px] text-slate-500">
              Loading invoice items…
            </span>
          ) : null}
          {hasInvoice && !loadingInvoiceItems ? (
            <span className="text-[11px] text-slate-500">
              {invoiceItems.length} item
              {invoiceItems.length === 1 ? "" : "s"} from invoice
            </span>
          ) : null}
          <SalesDiscountToggle
            value={discountTypeGlobal}
            onChange={setAllDiscountType}
          />
        </div>
      </div>

      {!hasInvoice ? (
        <p className="mb-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          Select a sales invoice first. Only items from that invoice can be
          added to this credit note.
        </p>
      ) : null}

      <div className="hidden rounded-t-lg border border-b-0 border-slate-200 bg-slate-50/90 lg:grid lg:grid-cols-[2rem_minmax(0,30%)_1fr_1fr_0.7fr_1.1fr_0.9fr_1.3fr_1.2fr] lg:items-center lg:gap-1.5 lg:px-2 lg:py-2">
        <div className="text-center text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          Sr.
        </div>
        <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          Product / Other Charges
        </div>
        <div className="text-center text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          HSN/SAC
        </div>
        <div className="text-center text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          Qty
        </div>
        <div className="text-center text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          UOM
        </div>
        <div className="text-right text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          Unit Price
        </div>
        <div className="text-center text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          Disc
        </div>
        <div className="text-center text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          {isInter ? "IGST" : "CGST / SGST"}
        </div>
        <div className="text-right text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          Total
        </div>
      </div>

      <div className="overflow-visible rounded-lg border border-slate-200 bg-white lg:rounded-t-none">
        {fields.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-slate-500">
            No items yet. Add a line to begin.
          </p>
        ) : (
          fields.map((field, index) => (
            <CreditNoteItemRow
              key={field.id}
              index={index}
              onRemove={() => {
                setSearchOpenIndex(null);
                remove(index);
              }}
              onAdd={() => append(emptyLineItem())}
              canRemove={fields.length > 1}
              isLast={index === fields.length - 1}
              taxType={taxType}
              searchOpenIndex={searchOpenIndex}
              onSearchOpenChange={setSearchOpenIndex}
              invoiceItems={invoiceItems}
              hasInvoice={hasInvoice}
            />
          ))
        )}

        <div className="grid grid-cols-2 gap-2 border-t border-amber-100 bg-amber-50 px-3 py-2.5 text-sm sm:grid-cols-3 lg:grid-cols-6">
          <div className="col-span-2 flex items-center font-semibold text-amber-900 sm:col-span-1 lg:col-span-1">
            Total Inv. Val
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-medium uppercase text-slate-500">
              Qty
            </span>
            <span className="font-semibold tabular-nums text-slate-800">
              {formatINR(totalQty)}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-medium uppercase text-slate-500">
              Gross
            </span>
            <span className="font-semibold tabular-nums text-slate-800">
              {formatINR(grossSum)}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-medium uppercase text-slate-500">
              Disc
            </span>
            <span className="font-semibold tabular-nums text-slate-800">
              {formatINR(discSum)}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-medium uppercase text-slate-500">
              {isInter ? "IGST" : "GST"}
            </span>
            <span className="font-semibold tabular-nums text-slate-800">
              {formatINR(taxSum)}
            </span>
          </div>
          <div className="col-span-2 flex flex-col items-end sm:col-span-1 lg:col-span-1">
            <span className="text-[10px] font-medium uppercase text-slate-500">
              Total
            </span>
            <span className="text-base font-bold tabular-nums text-slate-900">
              {formatINR(grand)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
