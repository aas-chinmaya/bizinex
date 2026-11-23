"use client";

import { useMemo } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RichTextEditor } from "@/components/editor";
import type { DeliveryChallanFormValues } from "../../types/delivery-challan-form.types";
import { applyTotalsToValues } from "../../utils/delivery-challan-form.utils";

function formatINR(n: number) {
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n || 0);
}

function SumRow({
  label,
  value,
  hint,
  strong,
}: {
  label: string;
  value: string;
  hint?: string;
  strong?: boolean;
}) {
  return (
    <div
      className={`flex items-start justify-between gap-3 ${
        strong ? "text-base font-semibold text-slate-900" : "text-sm text-slate-600"
      }`}
    >
      <span className="min-w-0">
        {label}
        {hint ? (
          <span className="mt-0.5 block text-[10px] font-normal text-slate-400">
            {hint}
          </span>
        ) : null}
      </span>
      <span className="inline-flex shrink-0 items-center gap-0.5 tabular-nums text-slate-800">
        <span className="text-slate-500" aria-hidden>
          ₹
        </span>
        <span>{value}</span>
      </span>
    </div>
  );
}

const TERMS_MAX_PLAIN = 1000;

/** Amount summary only (for embedding under items) */
export function DeliveryChallanSummary({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const { control } = useFormContext<DeliveryChallanFormValues>();
  const items = useWatch({ control, name: "items" });
  const taxType = useWatch({ control, name: "taxType" });
  const fromStateCode = useWatch({ control, name: "fromStateCode" });
  const toStateCode = useWatch({ control, name: "toStateCode" });

  const totals = useMemo(() => {
    const values: DeliveryChallanFormValues = {
      challanDate: "",
      challanType: "OUTWARD",
      deliveryReason: "DELIVERY",
      fromLocationType: "BRANCH",
      fromLocationName: "",
      toLocationType: "CUSTOMER",
      toLocationName: "",
      taxType: taxType || "INTRA_STATE",
      fromStateCode,
      toStateCode,
      items: items || [],
    };
    return applyTotalsToValues(values);
  }, [items, taxType, fromStateCode, toStateCode]);

  const isInter = (totals.taxType || taxType) === "INTER_STATE";

  const body = (
    <div className="space-y-2.5">
      <SumRow label="Items" value={String(totals.totalItems || 0)} />
      <SumRow label="Quantity" value={String(totals.totalQuantity || 0)} />
      <div className="border-t border-slate-100 pt-2" />
      <SumRow label="Taxable" value={formatINR(totals.taxableAmount || 0)} />
      {(totals.discountAmount || 0) > 0 ? (
        <SumRow
          label="Discount"
          value={formatINR(totals.discountAmount || 0)}
        />
      ) : null}
      {isInter ? (
        <SumRow
          label="IGST"
          hint="Inter-state"
          value={formatINR(totals.igstAmount || 0)}
        />
      ) : (
        <>
          <SumRow
            label="CGST"
            hint="Intra-state"
            value={formatINR(totals.cgstAmount || 0)}
          />
          <SumRow
            label="SGST"
            hint="Intra-state"
            value={formatINR(totals.sgstAmount || 0)}
          />
        </>
      )}
      <div className="border-t border-slate-200 pt-2">
        <SumRow
          label="Grand total"
          value={formatINR(totals.grandTotal || 0)}
          strong
        />
      </div>
    </div>
  );

  if (embedded) return body;
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">{body}</div>
  );
}

/** Remarks (left) + amount summary (right) + Terms rich text full width */
export function DeliveryChallanRemarksTermsCard() {
  const { control, setValue, register } =
    useFormContext<DeliveryChallanFormValues>();
  const terms = useWatch({ control, name: "termsAndConditions" }) ?? "";
  const plainLen = (terms || "").replace(/<[^>]+>/g, "").length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
        <div className="space-y-1.5">
          <Label className="text-sm text-slate-600">Remarks</Label>
          <Textarea
            {...register("remarks")}
            placeholder="Optional remarks…"
            className="min-h-[140px] resize-y text-sm"
            maxLength={2000}
          />
        </div>

        <div className="w-full">
          <h3 className="mb-2 text-sm font-semibold text-slate-800">
            Amount summary
          </h3>
          <div className="space-y-2.5 rounded-lg border border-slate-200 bg-white p-4">
            <DeliveryChallanSummary embedded />
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label className="text-sm text-slate-600">Terms &amp; conditions</Label>
          <span className="text-[11px] text-slate-400">
            {plainLen}/{TERMS_MAX_PLAIN}
          </span>
        </div>
        <div className="w-full rounded-md border border-slate-200 bg-white [&_.ProseMirror]:min-h-[72px] [&_.ProseMirror]:max-h-[160px] [&_.ProseMirror]:overflow-y-auto [&_.ProseMirror]:px-3 [&_.ProseMirror]:py-2 [&_.ProseMirror]:outline-none">
          <RichTextEditor
            value={terms || ""}
            onChange={(value: string) => {
              const plain = (value || "").replace(/<[^>]+>/g, "");
              if (plain.length > TERMS_MAX_PLAIN) return;
              setValue("termsAndConditions", value, {
                shouldDirty: true,
                shouldValidate: true,
              });
            }}
            placeholder="Payment / delivery / return terms…"
          />
        </div>
      </div>
    </div>
  );
}
