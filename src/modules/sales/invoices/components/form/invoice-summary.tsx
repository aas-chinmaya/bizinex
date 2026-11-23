
"use client";

import { useState, useRef, useEffect } from "react";
import { Check } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RichTextEditor } from "@/components/editor";
import type { InvoiceFormValues } from "../../types/invoice-form.types";
import type { TaxType } from "../../types/invoice.types";
import { formatINR, amountInWords, applyTotalsToValues } from "../../utils/invoice-form.utils";
import { InvoicePaymentSection } from "./invoice-payment-section";
import { TDS_SECTIONS } from "./invoice-tds-section";

function SumRow({
  label,
  value,
  hint,
  strong,
  money = true,
}: {
  label: string;
  value: string;
  hint?: string;
  strong?: boolean;
  money?: boolean;
}) {
  const trimmed = value.trim();
  const negative = trimmed.startsWith("−") || trimmed.startsWith("-");
  const numeric = trimmed
    .replace(/^[−-]\s*/, "")
    .replace(/^₹\s*/, "")
    .trim();

  return (
    <div
      className={`flex items-start justify-between gap-3 ${
        strong
          ? "text-base font-semibold text-slate-900"
          : "text-sm text-slate-600"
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
        {money ? (
          <>
            {negative ? <span>−</span> : null}
            <span className="text-slate-500" aria-hidden>
              ₹
            </span>
            <span>{numeric}</span>
          </>
        ) : (
          <span>{value}</span>
        )}
      </span>
    </div>
  );
}

export function InvoiceSummary() {
  const { control, setValue, watch, getValues } = useFormContext<InvoiceFormValues>();

  const taxType = (useWatch({ control, name: "taxType" }) ??
    "INTRA_STATE") as TaxType;
  const isInter = taxType === "INTER_STATE";

  const items = useWatch({ control, name: "items" }) ?? [];
  const tdsEntries = useWatch({ control, name: "tdsEntries" }) ?? [];

  const terms = watch("termsAndConditions") ?? "";
  const notes = watch("notes") ?? "";


  const live = (() => {
    const withTotals = applyTotalsToValues(
      {
        ...getValues(),
        items,
        taxType,
        roundOffAmount: 0,
        tdsEntries,
      } as InvoiceFormValues,
      false,
    );
    return {
      taxableAmount: withTotals.taxableAmount ?? 0,
      discountAmount: withTotals.discountAmount ?? 0,
      cgstAmount: withTotals.cgstAmount ?? 0,
      sgstAmount: withTotals.sgstAmount ?? 0,
      igstAmount: withTotals.igstAmount ?? 0,
      roundOffAmount: withTotals.roundOffAmount ?? 0,
      grandTotal: withTotals.grandTotal ?? 0,
      tdsAmount: withTotals.tdsAmount ?? 0,
      netPayableAmount: withTotals.netPayableAmount ?? withTotals.grandTotal ?? 0,
      tdsEntries: withTotals.tdsEntries ?? [],
    };
  })();

  const {
    taxableAmount,
    discountAmount,
    cgstAmount,
    sgstAmount,
    igstAmount,
    roundOffAmount,
    grandTotal,
    tdsAmount,
    netPayableAmount,
  } = live;

  const tdsSelected = (live.tdsEntries || [])
    .filter((t) => String(t.section || "").trim() && Number(t.rate) > 0)
    .map((t) => ({
      section: String(t.section).trim(),
      rate: Number(t.rate) || 0,
      amount: Number(t.amount) || 0,
    }));

  const [tdsOpen, setTdsOpen] = useState(false);
  const tdsMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!tdsOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (
        tdsMenuRef.current &&
        !tdsMenuRef.current.contains(e.target as Node)
      ) {
        setTdsOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [tdsOpen]);

  const applyTdsList = (
    list: { section: string; rate: number; amount?: number }[],
  ) => {
    const entries = list
      .filter((t) => String(t.section || "").trim() && Number(t.rate) > 0)
      .map((t) => ({
        section: String(t.section).trim(),
        rate: Number(t.rate) || 0,
        amount: 0,
      }));
    const current = getValues();
    const next = applyTotalsToValues(
      { ...current, tdsEntries: entries },
      false,
    );
    setValue("tdsEntries", next.tdsEntries ?? entries, { shouldDirty: true });
    setValue("tdsAmount", next.tdsAmount ?? 0, { shouldDirty: true });
    setValue("netPayableAmount", next.netPayableAmount ?? 0, {
      shouldDirty: true,
    });
    const paid = Number(current.paidAmount) || 0;
    const net = Number(next.netPayableAmount) || 0;
    setValue(
      "pendingAmount",
      Math.max(0, Math.round((net - paid) * 100) / 100),
      { shouldDirty: false },
    );
  };

  const toggleSection = (code: string) => {
    const exists = tdsSelected.find((t) => t.section === code);
    if (exists) {
      applyTdsList(tdsSelected.filter((t) => t.section !== code));
      return;
    }
    const meta = TDS_SECTIONS.find((s) => s.value === code);
    applyTdsList([
      ...tdsSelected,
      { section: code, rate: meta?.defaultRate ?? 2, amount: 0 },
    ]);
  };

  const setSectionRate = (code: string, rate: number) => {
    applyTdsList(
      tdsSelected.map((t) =>
        t.section === code ? { ...t, rate, amount: 0 } : t,
      ),
    );
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
        <div className="space-y-4">
          <InvoicePaymentSection />

          <div className="space-y-1.5">
            <Label className="text-sm text-slate-600">Internal notes</Label>
            <Textarea
              value={notes.replace(/<[^>]+>/g, "")}
              onChange={(e) =>
                setValue("notes", e.target.value, {
                  shouldDirty: true,
                })
              }
              placeholder="Internal remarks (not shown on PDF)…"
              className="min-h-[120px] resize-y text-sm"
              maxLength={2000}
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="px-4 py-3">
              <h3 className="text-sm font-semibold text-slate-800">
                Payment summary
              </h3>
            </div>
            <div className="space-y-2.5 border-t border-slate-100 px-4 py-3">
              <SumRow label="Taxable amount" value={formatINR(taxableAmount)} />
              {discountAmount > 0 ? (
                <SumRow
                  label="Discount"
                  value={`− ${formatINR(discountAmount)}`}
                />
              ) : null}

              {isInter ? (
                <SumRow
                  label="IGST"
                  hint="Inter-state supply — single GST"
                  value={formatINR(igstAmount)}
                />
              ) : (
                <>
                  <SumRow
                    label="CGST"
                    hint="Central GST (intra-state)"
                    value={formatINR(cgstAmount)}
                  />
                  <SumRow
                    label="SGST"
                    hint="State GST (intra-state)"
                    value={formatINR(sgstAmount)}
                  />
                </>
              )}

              {/* Backend always rounds the grand total to the nearest rupee */}
              <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
                <span className="text-sm text-slate-600">Round off</span>
                <span className="text-sm tabular-nums text-slate-800">
                  {formatINR(roundOffAmount)}
                </span>
              </div>

              {/* TDS — inline list (no absolute overlay / no card clip) */}
              <div className="border-t border-slate-100 pt-2" ref={tdsMenuRef}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-slate-600">TDS</span>
                  <button
                    type="button"
                    onClick={() => setTdsOpen((o) => !o)}
                    className="text-sm font-semibold text-primary hover:opacity-90"
                  >
                    {tdsOpen ? "Close" : "+ Add TDS"}
                  </button>
                </div>

                {tdsOpen ? (
                  <div className="mt-2 overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <div className="max-h-48 overflow-y-auto">
                      {TDS_SECTIONS.map((s, i) => {
                        const picked = tdsSelected.some(
                          (t) => t.section === s.value,
                        );
                        return (
                          <button
                            key={s.value}
                            type="button"
                            onClick={() => toggleSection(s.value)}
                            className={`flex w-full items-start gap-2.5 px-3 py-2 text-left hover:bg-slate-50 ${
                              i > 0 ? "border-t border-slate-100" : ""
                            } ${picked ? "bg-[var(--secondary,#ebf2ff)]/80" : ""}`}
                          >
                            <span
                              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                picked
                                  ? "border-primary bg-primary text-white"
                                  : "border-slate-300 bg-white"
                              }`}
                            >
                              {picked ? (
                                <Check className="h-3 w-3" strokeWidth={3} />
                              ) : null}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-xs font-medium text-slate-800">
                                {s.short}
                                <span className="ml-1 font-normal text-slate-500">
                                  @ {s.defaultRate}%
                                </span>
                              </span>
                              <span className="block text-[10px] leading-snug text-slate-400">
                                {s.label
                                  .replace(s.short + " — ", "")
                                  .replace(s.short + " - ", "")}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {tdsSelected.length > 0 ? (
                      <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-3 py-1.5">
                        <button
                          type="button"
                          className="text-[11px] text-slate-500 hover:text-slate-800"
                          onClick={() => applyTdsList([])}
                        >
                          Clear
                        </button>
                        <button
                          type="button"
                          className="text-[11px] font-semibold text-primary"
                          onClick={() => setTdsOpen(false)}
                        >
                          Done
                        </button>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {tdsSelected.length > 0 ? (
                  <div className="mt-1.5 flex items-start justify-between gap-2 text-xs text-slate-600">
                    <span className="min-w-0 truncate">
                      {tdsSelected
                        .map((t) => `${t.section} @ ${t.rate}%`)
                        .join(" · ")}
                    </span>
                    <span className="shrink-0 tabular-nums text-slate-800">
                      −₹{formatINR(tdsAmount)}
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="border-t border-slate-200 pt-2 space-y-2">
                <SumRow
                  label="Grand total"
                  value={formatINR(grandTotal)}
                  strong
                />

                {tdsAmount > 0 ? (
                  <SumRow
                    label="Net payable"
                    value={formatINR(netPayableAmount)}
                    strong
                  />
                ) : null}

                <p className="mt-1 text-[11px] text-slate-500">
                  {amountInWords(tdsAmount > 0 ? netPayableAmount : grandTotal)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label className="text-sm text-slate-600">
            Terms &amp; conditions <span className="text-red-500">*</span>
          </Label>
          <span className="text-[11px] text-slate-400">
            {(terms || "").replace(/<[^>]+>/g, "").length}/1000
          </span>
        </div>
        <div className="w-full rounded-lg border border-slate-200 bg-white [&_.ProseMirror]:min-h-[72px] [&_.ProseMirror]:max-h-[160px] [&_.ProseMirror]:overflow-y-auto [&_.ProseMirror]:px-3 [&_.ProseMirror]:py-2 [&_.ProseMirror]:outline-none">
          <RichTextEditor
            value={terms}
            onChange={(value) => {
              const plain = (value || "").replace(/<[^>]+>/g, "");
              if (plain.length > 1000) return;
              setValue("termsAndConditions", value, {
                shouldDirty: true,
                shouldValidate: true,
              });
            }}
            placeholder="Payment terms, delivery…"
          />
        </div>
      </div>
    </div>
  );
}