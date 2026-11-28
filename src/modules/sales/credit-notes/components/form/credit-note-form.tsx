"use client";

import { useState } from "react";
import { useForm, useWatch, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { FieldErrors, Resolver } from "react-hook-form";
import { notify } from "@/lib/toast";
import { FormPageHeader } from "@/modules/sales/shared/components/ui/form-page-header";
import { SalesSectionCard } from "@/modules/sales/shared/components/ui/sales-table";

import type { Invoice } from "@/modules/sales/invoices/types/invoice.types";
import {
  useCreateCreditNoteMutation,
  type ReturnInvoiceLookup,
} from "../../api/credit-note.api";
import { createCreditNoteFormSchema } from "../../schemas/credit-note.schema";
import type {
  CreditNoteFormProps,
  CreditNoteFormValues,
} from "../../types/credit-note-form.types";
import {
  getDefaultCreditNoteValues,
  toCreatePayload,
} from "../../utils/credit-note.utils";

import { InvoicePreview } from "@/modules/sales/invoices/components/view/invoice-preview";
import {
  CreditNoteHeaderFields,
  CreditNoteInvoiceLookup,
} from "./credit-note-header-fields";
import { CreditNoteItemsSection } from "./credit-note-items-section";
import { CreditNoteFormActions } from "./credit-note-form-actions";

function firstErrorMessage(errors: FieldErrors<CreditNoteFormValues>): string {
  if (errors.customerId?.message) return String(errors.customerId.message);
  if (errors.salesInvoiceId?.message)
    return String(errors.salesInvoiceId.message);
  if (errors.remarks?.message) return String(errors.remarks.message);
  if (errors.items?.message) return String(errors.items.message);
  if (errors.items && Array.isArray(errors.items)) {
    for (const row of errors.items) {
      if (!row || typeof row !== "object") continue;
      const r = row as Record<string, { message?: string }>;
      for (const key of Object.keys(r)) {
        if (r[key]?.message) return String(r[key].message);
      }
    }
  }
  if (errors.creditNoteDate?.message)
    return String(errors.creditNoteDate.message);
  if (errors.reason?.message) return String(errors.reason.message);
  return "Please fix the highlighted fields";
}

export function CreditNoteForm({ onSuccess, onCancel }: CreditNoteFormProps) {
  const [step, setStep] = useState<"invoice" | "review" | "details">("invoice");
  const [invoiceData, setInvoiceData] = useState<{
    lookup: ReturnInvoiceLookup;
    invoice: Invoice;
  } | null>(null);
  const [createCreditNote, { isLoading: saving }] =
    useCreateCreditNoteMutation();

  const form = useForm<CreditNoteFormValues>({
    resolver: zodResolver(
      createCreditNoteFormSchema,
    ) as unknown as Resolver<CreditNoteFormValues>,
    defaultValues: getDefaultCreditNoteValues(),
    mode: "onChange",
  });

  const {
    handleSubmit,
    getValues,
    formState: { isValid },
  } = form;

  const reason = useWatch({ control: form.control, name: "reason" });

  const onSubmit = async (values: CreditNoteFormValues) => {
    if (step !== "details" || saving) return;
    if (!values.customerId?.trim()) {
      notify.error("Select a customer");
      return;
    }
    if (!invoiceData || invoiceData.invoice.id !== values.salesInvoiceId) {
      notify.error("Select an invoice");
      return;
    }
    if (values.reason === "OTHER" && !(values.remarks || "").trim()) {
      notify.error("Remarks are required for Other reason");
      return;
    }
    const filled = (values.items || []).filter(
      (it) => (it.itemName || "").trim() || (it.productId || "").trim(),
    );
    if (!filled.length) {
      notify.error("Add at least one item");
      return;
    }
    if (filled.some((it) => !(it.productId || "").trim())) {
      notify.error("Select an item for each line");
      return;
    }

    const currentItems = getValues("items").filter((item) => item.productId);
    if (
      values.reason === "SALES_RETURN" &&
      currentItems.some(
        (item) =>
          !item.salesInvoiceItemId ||
          item.stockAvailable == null ||
          item.quantity > item.stockAvailable,
      )
    ) {
      notify.error(
        "Select checked invoice items and use the remaining quantities.",
      );
      return;
    }

    try {
      const payload = toCreatePayload(getValues());
      const res = await createCreditNote(payload).unwrap();
      notify.success(res.message || "Credit note created");
      onSuccess?.(res.data);
    } catch (e) {
      const err = e as { data?: { message?: string }; message?: string };
      notify.error(err?.data?.message || err?.message || "Save failed");
    }
  };

  const onInvalid = (errors: FieldErrors<CreditNoteFormValues>) => {
    if (step !== "details") return;
    notify.error(firstErrorMessage(errors));
  };

  return (
    <FormProvider {...form}>
      <form
        onSubmit={handleSubmit(onSubmit, onInvalid)}
        className="flex w-full min-w-0 flex-col space-y-6"
        noValidate
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <FormPageHeader
            title="Create credit note"
            description="Find the original invoice and choose what to credit"
          />
          <CreditNoteFormActions
            showCreate={step === "details"}
            canContinue={Boolean(invoiceData)}
            onContinue={() => setStep("details")}
            isSubmitting={saving}
            isValid={isValid}
            onBack={step === "details" ? () => setStep("review") : onCancel}
          />
        </div>

        <SalesSectionCard
          title={step === "details" ? "Credit note details" : "Sales invoice"}
          headerRight={
            <span className="text-xs tabular-nums text-slate-500">
              Step {step === "details" ? 2 : 1} of 2
            </span>
          }
        >
          <div hidden={step === "details"}>
            <CreditNoteInvoiceLookup
              onInvoiceChange={(lookup, invoice) => {
                setStep("invoice");
                setInvoiceData(lookup && invoice ? { lookup, invoice } : null);
              }}
            />
            {invoiceData ? (
              <div className="mt-5 border-t border-slate-200">
                <InvoicePreview invoice={invoiceData.invoice} />
              </div>
            ) : null}
          </div>

          {invoiceData && step !== "invoice" ? (
            <div hidden={step !== "details"}>
              <p className="mb-4 break-words text-sm font-medium text-slate-700">
                {invoiceData.invoice.invoiceNumber}
                {invoiceData.invoice.buyerName
                  ? " · " + invoiceData.invoice.buyerName
                  : ""}
              </p>
              <CreditNoteHeaderFields />
              <section className="mt-5 space-y-3 border-t border-slate-200 pt-5">
                <h3 className="text-sm font-semibold text-slate-800">
                  {reason === "SALES_RETURN" ? "Return items" : "Credit items"}
                </h3>
                <CreditNoteItemsSection
                  key={invoiceData.invoice.id + ":" + reason}
                  {...invoiceData}
                  isReturn={reason === "SALES_RETURN"}
                />
              </section>
            </div>
          ) : null}
        </SalesSectionCard>
      </form>
    </FormProvider>
  );
}
