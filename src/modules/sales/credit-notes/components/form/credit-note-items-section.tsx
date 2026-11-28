"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import type { CreditNoteFormValues } from "../../types/credit-note-form.types";
import type { TaxType } from "../../types/credit-note.types";
import {
  calcLine,
  emptyLineItem,
  formatINR,
} from "../../utils/credit-note.utils";
import { SalesDiscountToggle } from "@/modules/sales/shared/components/ui/sales-table";
import { CircleCheck, CircleX, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Invoice } from "@/modules/sales/invoices/types/invoice.types";
import {
  useCheckReturnEligibilityMutation,
  type ReturnEligibilityResult,
  type ReturnInvoiceLookup,
} from "../../api/credit-note.api";
import { CreditNoteSummary } from "./credit-note-summary";
import { CreditNoteInvoiceItemPicker } from "./credit-note-invoice-item-picker";
import { CreditNoteItemRow } from "./credit-note-item-row";

/** Normalized invoice line used by item rows */
export type InvoiceLineOption = {
  lineNumber: number;
  salesInvoiceItemId: string;
  batchId: string | null;
  batchNumber: string | null;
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

const POLICY_LABELS = {
  PRODUCT: "Product policy",
  CATEGORY: "Category policy",
  BRANCH_DEFAULT: "Branch default",
};

const deadlineFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export function CreditNoteItemsSection({
  lookup,
  invoice,
  isReturn,
}: {
  lookup: ReturnInvoiceLookup;
  invoice: Invoice;
  isReturn: boolean;
}) {
  const quantityId = useId();
  const { control, getValues, setValue } =
    useFormContext<CreditNoteFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const [searchOpenIndex, setSearchOpenIndex] = useState<number | null>(null);
  const [eligibility, setEligibility] =
    useState<ReturnEligibilityResult | null>(null);
  const [checkError, setCheckError] = useState("");
  const [checkEligibility, { isLoading: checking }] =
    useCheckReturnEligibilityMutation();

  const checkAllItems = useCallback(async () => {
    setCheckError("");
    try {
      const { success, message, data } = await checkEligibility({
        invoiceNumber: lookup.invoice.invoiceNumber,
        invoiceItemIds: lookup.items.map((item) => item.salesInvoiceItemId),
      }).unwrap();
      if (!success) {
        setCheckError(message || "Could not check invoice items. Try again.");
        return;
      }
      if (
        data?.invoice?.salesInvoiceId !== lookup.invoice.salesInvoiceId ||
        !Array.isArray(data.items) ||
        !lookup.items.every((item) =>
          data.items.some(
            (result) => result.invoiceItemId === item.salesInvoiceItemId,
          ),
        )
      ) {
        setCheckError(
          "The check did not return results for this invoice. Try again.",
        );
        return;
      }
      setEligibility(data);
    } catch (error) {
      const failure = error as { data?: { message?: string } };
      setCheckError(
        failure.data?.message || "Could not check invoice items. Try again.",
      );
    }
  }, [checkEligibility, lookup]);

  const hasStartedCheck = useRef(false);
  useEffect(() => {
    if (!isReturn || lookup.items.length === 0 || hasStartedCheck.current)
      return;
    hasStartedCheck.current = true;
    void checkAllItems();
  }, [checkAllItems, isReturn, lookup.items.length]);

  const invoiceItems = lookup.items.flatMap(
    (item, index): InvoiceLineOption[] => {
      const detail = invoice.items?.find(
        (line) => line.id === item.salesInvoiceItemId,
      );
      const result = eligibility?.items.find(
        (line) => line.invoiceItemId === item.salesInvoiceItemId,
      );
      const quantity = isReturn
        ? Math.min(item.quantity, result?.remainingReturnableQuantity ?? 0)
        : item.quantity;
      if (
        !item.productId ||
        !detail ||
        !(quantity > 0) ||
        (isReturn && !result?.isEligible)
      )
        return [];
      return [
        {
          lineNumber: index + 1,
          salesInvoiceItemId: item.salesInvoiceItemId,
          productId: item.productId,
          itemName: item.itemName,
          itemCode: item.itemCode,
          batchId: item.batch.batchId,
          batchNumber: item.batch.batchNumber,
          quantity,
          unitPrice: Number(
            detail.unitPrice ?? detail.rate ?? detail.price ?? 0,
          ),
          gstRate: Number(detail.gstRate ?? detail.taxRate ?? 0),
          unit: detail.unit || undefined,
          hsnSacCode: detail.hsnSacCode || undefined,
          classification: detail.classification || undefined,
          description: detail.description,
        },
      ];
    },
  );

  const taxType = (useWatch({ control, name: "taxType" }) ??
    "INTRA_STATE") as TaxType;
  const isInter = taxType === "INTER_STATE";
  const items = useWatch({ control, name: "items" }) ?? [];
  const setReturnQuantity = (line: InvoiceLineOption, input: number) => {
    const quantity = Number.isFinite(input)
      ? Math.min(Math.max(Math.round(input * 1000) / 1000, 0), line.quantity)
      : 0;
    const current = getValues("items").filter(
      (item) =>
        item.salesInvoiceItemId &&
        item.salesInvoiceItemId !== line.salesInvoiceItemId,
    );
    if (quantity > 0) {
      const original = invoice.items.find(
        (item) => item.id === line.salesInvoiceItemId,
      );
      const discountPerUnit =
        Number(original?.discountAmount ?? 0) / Number(original?.quantity || 1);
      current.push({
        ...emptyLineItem(),
        salesInvoiceItemId: line.salesInvoiceItemId,
        batchId: line.batchId,
        batchNumber: line.batchNumber,
        productId: line.productId,
        itemName: line.itemName,
        itemCode: line.itemCode,
        hsnSacCode: line.hsnSacCode,
        description: line.description,
        unit: line.unit,
        classification: line.classification,
        stockAvailable: line.quantity,
        quantity,
        unitPrice: line.unitPrice,
        rate: line.unitPrice,
        gstRate: line.gstRate,
        taxRate: line.gstRate,
        discountType: "FIXED",
        discountValue: Math.round(discountPerUnit * quantity * 100) / 100,
      });
    }
    current.sort(
      (a, b) =>
        invoiceItems.findIndex(
          (item) => item.salesInvoiceItemId === a.salesInvoiceItemId,
        ) -
        invoiceItems.findIndex(
          (item) => item.salesInvoiceItemId === b.salesInvoiceItemId,
        ),
    );
    setValue("items", current, { shouldDirty: true, shouldValidate: true });
  };

  const discountTypeGlobal =
    (useWatch({ control, name: "items.0.discountType" }) as
      "PERCENTAGE" | "FIXED") ?? "PERCENTAGE";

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
      <div className="mb-4 space-y-3">
        {isReturn && !eligibility && lookup.items.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-600">
              {checking
                ? "Checking return eligibility for invoice items…"
                : "Check which invoice items can be returned."}
            </p>
            <Button
              type="button"
              variant="outline"
              disabled={checking}
              onClick={() => void checkAllItems()}
            >
              {checking
                ? "Checking…"
                : checkError
                  ? "Retry check"
                  : "Check all items"}
            </Button>
          </div>
        ) : null}
        {checkError ? (
          <p role="alert" className="text-sm text-red-600">
            {checkError}
          </p>
        ) : null}
        {lookup.items.length === 0 ? (
          <p className="text-sm text-slate-600">This invoice has no items.</p>
        ) : null}
        {eligibility ? (
          <div className="space-y-3">
            <p
              role="status"
              className="flex items-center gap-2 text-sm text-slate-700"
            >
              <ShieldCheck
                aria-hidden="true"
                className="size-4 shrink-0 text-slate-500"
              />
              <span>
                {eligibility.summary.eligibleItems} eligible ·{" "}
                {eligibility.summary.ineligibleItems} ineligible
                {eligibility.branchPolicy?.policyName
                  ? " · " + eligibility.branchPolicy.policyName
                  : ""}
              </span>
            </p>
            {invoiceItems.length > 0 ? (
              <div className="relative z-10 max-w-sm">
                <CreditNoteInvoiceItemPicker
                  lines={invoiceItems}
                  isReturn
                  onSelect={(line) => {
                    if (line)
                      document
                        .getElementById(
                          quantityId + "-" + line.salesInvoiceItemId,
                        )
                        ?.focus();
                  }}
                />
              </div>
            ) : null}
            <div className="overflow-x-auto rounded-md border border-slate-200">
              <table className="w-full min-w-[38rem] text-left text-sm">
                <caption className="sr-only">
                  Sales return eligibility by invoice line
                </caption>
                <thead className="bg-slate-50 text-xs text-slate-600">
                  <tr>
                    <th scope="col" className="px-3 py-2">
                      Invoice item
                    </th>
                    <th scope="col" className="px-3 py-2 text-right">
                      Invoiced
                    </th>
                    <th scope="col" className="px-3 py-2 text-right">
                      Returned
                    </th>
                    <th scope="col" className="px-3 py-2 text-right">
                      Remaining
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Eligibility
                    </th>
                    <th scope="col" className="px-3 py-2 text-right">
                      Qty to return
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {lookup.items.map((item, index) => {
                    const result = eligibility.items.find(
                      (line) => line.invoiceItemId === item.salesInvoiceItemId,
                    );
                    if (!result) return null;
                    const policy = result.policy;
                    const deadline = policy?.returnDeadline
                      ? Date.parse(policy.returnDeadline)
                      : NaN;
                    const option = invoiceItems.find(
                      (line) =>
                        line.salesInvoiceItemId === item.salesInvoiceItemId,
                    );
                    const selectedQty = items.find(
                      (line) =>
                        line.salesInvoiceItemId === item.salesInvoiceItemId,
                    )?.quantity;
                    return (
                      <tr
                        key={item.salesInvoiceItemId}
                        className="border-t border-slate-200 align-top"
                      >
                        <th scope="row" className="px-3 py-2 font-medium">
                          {index + 1}. {item.itemName}
                          <div className="text-xs font-normal text-slate-500">
                            {item.itemCode}
                            {item.batch.batchNumber
                              ? " · Batch " + item.batch.batchNumber
                              : ""}
                          </div>
                        </th>
                        <td className="px-3 py-2 text-right tabular-nums">
                          {result.purchasedQuantity}
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums">
                          {result.previouslyReturnedQuantity}
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums">
                          {result.remainingReturnableQuantity}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={
                              result.isEligible
                                ? "inline-flex items-center gap-1.5 font-medium text-emerald-700"
                                : "inline-flex items-center gap-1.5 font-medium text-amber-800"
                            }
                          >
                            {result.isEligible ? (
                              <CircleCheck
                                aria-hidden="true"
                                className="size-4"
                              />
                            ) : (
                              <CircleX aria-hidden="true" className="size-4" />
                            )}
                            {result.isEligible
                              ? "Returnable"
                              : "Not returnable"}
                          </span>
                          {policy ? (
                            <p className="mt-1 text-xs text-slate-600">
                              {POLICY_LABELS[policy.source]}
                              {policy.isReturnable &&
                              policy.returnPeriodDays > 0
                                ? " · " +
                                  policy.returnPeriodDays +
                                  "-day return window"
                                : ""}
                              {policy.isReturnable && Number.isFinite(deadline)
                                ? " · Deadline " +
                                  deadlineFormat.format(deadline)
                                : ""}
                            </p>
                          ) : null}
                          {result.reasons.length > 0 ? (
                            <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-slate-600">
                              {result.reasons.map((reason) => (
                                <li key={reason}>{reason}</li>
                              ))}
                            </ul>
                          ) : null}
                        </td>
                        <td className="px-3 py-2 text-right">
                          {option ? (
                            <Input
                              id={quantityId + "-" + item.salesInvoiceItemId}
                              type="number"
                              min={0}
                              max={option.quantity}
                              step="0.001"
                              inputMode="decimal"
                              value={selectedQty ?? ""}
                              placeholder="0"
                              className="ml-auto h-8 w-24 text-right tabular-nums"
                              aria-label={
                                "Quantity to return for line " +
                                (index + 1) +
                                " " +
                                item.itemName
                              }
                              onChange={(event) =>
                                setReturnQuantity(
                                  option,
                                  event.currentTarget.valueAsNumber,
                                )
                              }
                            />
                          ) : (
                            <span aria-label="Quantity unavailable">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {invoiceItems.length === 0 ? (
              <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
                No items on this invoice can be added to a Sales Return credit
                note.
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      {!isReturn && lookup.items.length > 0 && invoiceItems.length === 0 ? (
        <p className="text-sm text-slate-600">
          This invoice has no items available to credit.
        </p>
      ) : null}

      {isReturn && invoiceItems.length > 0 ? (
        <div className="mt-5 border-t border-slate-200 pt-5">
          <CreditNoteSummary />
        </div>
      ) : null}

      {!isReturn && invoiceItems.length > 0 ? (
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-800">
              Items to credit
            </h3>
            <SalesDiscountToggle
              value={discountTypeGlobal}
              onChange={setAllDiscountType}
            />
          </div>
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
                  onAdd={() => {
                    if (fields.length < invoiceItems.length)
                      append(emptyLineItem());
                  }}
                  canRemove={fields.length > 1}
                  isLast={
                    index === fields.length - 1 &&
                    fields.length < invoiceItems.length
                  }
                  taxType={taxType}
                  searchOpenIndex={searchOpenIndex}
                  onSearchOpenChange={setSearchOpenIndex}
                  invoiceItems={invoiceItems.filter(
                    (line) =>
                      !items.some(
                        (item, itemIndex) =>
                          itemIndex !== index &&
                          item.salesInvoiceItemId === line.salesInvoiceItemId,
                      ),
                  )}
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
          <div className="mt-6 border-t border-slate-100 pt-5">
            <CreditNoteSummary />
          </div>
        </div>
      ) : null}
    </div>
  );
}
