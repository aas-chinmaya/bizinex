"use client";

import { useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LoaderCircle, Search } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormField } from "@/modules/sales/shared/components/ui/form-field";
import { Button } from "@/components/ui/button";
import type { Invoice } from "@/modules/sales/invoices/types/invoice.types";
import {
  normalizeFullReturnInvoice,
  useLookupReturnInvoiceMutation,
  type ReturnInvoiceLookup,
} from "../../api/credit-note.api";
import type { CreditNoteFormValues } from "@/modules/sales/credit-notes/types/credit-note-form.types";
import type { CreditNoteReason } from "@/modules/sales/credit-notes/types/credit-note.types";
import {
  REASON_OPTIONS,
  emptyLineItem,
} from "@/modules/sales/credit-notes/utils/credit-note.utils";

export function CreditNoteHeaderFields() {
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = useFormContext<CreditNoteFormValues>();
  const reason = useWatch({ control, name: "reason" });
  const taxType = useWatch({ control, name: "taxType" }) || "INTRA_STATE";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <FormField label="Date" required>
          <Input type="date" className="h-9" {...register("creditNoteDate")} />
        </FormField>

        <FormField label="Reason" required>
          <Select
            value={reason}
            onValueChange={(v) => {
              setValue("items", [emptyLineItem()], { shouldDirty: true });
              setValue("roundOffAmount", 0);
              setValue("reason", v as CreditNoteReason, {
                shouldDirty: true,
                shouldValidate: true,
              });
            }}
          >
            <SelectTrigger className="h-9">
              <SelectValue placeholder="Select reason" />
            </SelectTrigger>
            <SelectContent>
              {REASON_OPTIONS.map((r) => (
                <SelectItem key={r.value} value={r.value}>
                  {r.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <FormField label="Tax type">
          <Select
            value={taxType}
            onValueChange={(v) =>
              setValue("taxType", v as CreditNoteFormValues["taxType"], {
                shouldDirty: true,
              })
            }
          >
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="INTRA_STATE">Intra-state</SelectItem>
              <SelectItem value="INTER_STATE">Inter-state</SelectItem>
            </SelectContent>
          </Select>
        </FormField>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="credit-note-remarks">
          Remarks
          {reason === "OTHER" ? <span className="text-red-500"> *</span> : null}
        </Label>
        <Textarea
          id="credit-note-remarks"
          className="min-h-20"
          maxLength={1000}
          aria-invalid={Boolean(errors.remarks)}
          aria-describedby={
            errors.remarks ? "credit-note-remarks-error" : undefined
          }
          {...register("remarks")}
        />
        {errors.remarks ? (
          <p id="credit-note-remarks-error" className="text-xs text-red-600">
            {errors.remarks.message}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function CreditNoteInvoiceLookup({
  onInvoiceChange,
}: {
  onInvoiceChange: (
    lookup: ReturnInvoiceLookup | null,
    invoice: Invoice | null,
  ) => void;
}) {
  const { register, setValue } = useFormContext<CreditNoteFormValues>();
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [error, setError] = useState("");
  const [searching, setSearching] = useState(false);
  const requestVersion = useRef(0);
  const [lookupInvoice] = useLookupReturnInvoiceMutation();

  const clearInvoice = () => {
    requestVersion.current += 1;
    setError("");
    setSearching(false);
    setSelectedInvoice(null);
    onInvoiceChange(null, null);
    if (selectedInvoice) {
      setValue("customerId", "");
      setValue("customerName", "");
      setValue("customerPhone", null);
      setValue("customerEmail", null);
      setValue("customerGSTIN", null);
      setValue("salesInvoiceNumber", null);
      setValue("placeOfSupply", undefined);
      setValue("placeOfSupplyCode", undefined);
      setValue("items", [emptyLineItem()]);
      setValue("roundOffAmount", 0);
      setValue("salesInvoiceId", "", { shouldValidate: true });
    }
  };

  const searchInvoice = async () => {
    if (!invoiceNumber.trim() || searching || selectedInvoice) return;
    const version = ++requestVersion.current;
    setError("");
    setSearching(true);
    try {
      const { success, message, data } = await lookupInvoice({
        invoiceNumber: invoiceNumber.trim(),
      }).unwrap();
      if (version !== requestVersion.current) return;
      if (
        !success ||
        !data?.id ||
        !data.invoiceNumber ||
        !Array.isArray(data.items)
      ) {
        setError(
          success
            ? "The invoice response is incomplete. Try again."
            : message || "Could not find the invoice.",
        );
        return;
      }
      const { invoice, lookup } = normalizeFullReturnInvoice(data);
      const customerId = lookup.invoice.customerId;
      if (!customerId) {
        setError(
          "This invoice has no linked customer. Search for another invoice.",
        );
        return;
      }
      if (lookup.invoice.invoiceStatus === "CANCELLED") {
        setError("This invoice is cancelled. Search for another invoice.");
        return;
      }
      if (invoice.invoiceStatus === "DRAFT") {
        setError(
          "This invoice is still a draft. Search for an issued invoice.",
        );
        return;
      }
      setValue("customerId", customerId, { shouldValidate: true });
      setValue(
        "customerName",
        invoice.buyerName || invoice.customer?.name || "",
      );
      setValue(
        "customerPhone",
        invoice.buyerPhone ?? invoice.customer?.phone ?? null,
      );
      setValue(
        "customerEmail",
        invoice.buyerEmail ?? invoice.customer?.email ?? null,
      );
      setValue(
        "customerGSTIN",
        invoice.buyerGSTIN ?? invoice.customer?.gstin ?? null,
      );
      setSelectedInvoice(invoice);
      onInvoiceChange(lookup, invoice);
      setValue("salesInvoiceId", lookup.invoice.salesInvoiceId, {
        shouldDirty: true,
        shouldValidate: true,
      });
      setValue("salesInvoiceNumber", lookup.invoice.invoiceNumber);
      setValue(
        "taxType",
        invoice.taxType === "INTER_STATE" ? "INTER_STATE" : "INTRA_STATE",
      );
      setValue("placeOfSupply", invoice.placeOfSupply ?? undefined);
      setValue("placeOfSupplyCode", invoice.placeOfSupplyCode ?? undefined);
    } catch (failure) {
      if (version !== requestVersion.current) return;
      const response = failure as { data?: { message?: string } };
      setError(
        response.data?.message || "Could not load the invoice. Try again.",
      );
    } finally {
      if (version === requestVersion.current) setSearching(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="max-w-lg space-y-2">
        <label
          htmlFor="credit-note-invoice-number"
          className="text-xs font-medium text-slate-600"
        >
          Sales invoice number <span className="text-red-500">*</span>
        </label>
        <div className="flex gap-2">
          <Input
            id="credit-note-invoice-number"
            className="h-9"
            value={invoiceNumber}
            placeholder="Enter the exact invoice number"
            aria-describedby="credit-note-lookup-status"
            aria-invalid={Boolean(error)}
            onChange={(event) => {
              setInvoiceNumber(event.target.value);
              clearInvoice();
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void searchInvoice();
              }
            }}
          />
          <Button
            type="button"
            variant="outline"
            disabled={
              !invoiceNumber.trim() || searching || Boolean(selectedInvoice)
            }
            onClick={() => void searchInvoice()}
          >
            {searching ? (
              <LoaderCircle
                aria-hidden="true"
                className="size-4 animate-spin"
              />
            ) : (
              <Search aria-hidden="true" className="size-4" />
            )}
            {searching ? "Searching…" : "Search"}
          </Button>
        </div>
        <p
          id="credit-note-lookup-status"
          role="status"
          className={error ? "text-xs text-red-600" : "text-xs text-slate-500"}
        >
          {error ||
            (searching
              ? "Loading invoice details and items…"
              : selectedInvoice
                ? "Invoice verified. Edit the number to find a different invoice."
                : "Enter the number as it appears on the sales invoice.")}
        </p>
        <input type="hidden" {...register("salesInvoiceId")} />
        <input type="hidden" {...register("salesInvoiceNumber")} />
      </div>
    </div>
  );
}
