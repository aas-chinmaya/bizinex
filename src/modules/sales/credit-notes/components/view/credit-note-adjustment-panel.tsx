"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  CreditNote,
  CreditNoteSettlementType,
  PaymentMethod,
} from "@/modules/sales/credit-notes/types/credit-note.types";

const MAX_REMARKS = 200;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  creditNote: CreditNote;
  onSubmit: (payload: {
    type: CreditNoteSettlementType;
    settlementDate: string;
    amount: number;
    remarks?: string;
    paymentMethod?: PaymentMethod;
    transactionReference?: string;
  }) => Promise<void>;
}

export function CreditNoteAdjustmentPanel({
  open,
  onOpenChange,
  creditNote,
  onSubmit,
}: Props) {
  const maxAmount = Number(creditNote.grandTotal) || 0;
  const [type, setType] = useState<CreditNoteSettlementType>("REFUND");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [amount, setAmount] = useState(maxAmount);
  const [remarks, setRemarks] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const [transactionReference, setTransactionReference] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setType("REFUND");
    setDate(new Date().toISOString().slice(0, 10));
    setAmount(maxAmount);
    setRemarks("");
    setPaymentMethod("CASH");
    setTransactionReference("");
    setError(null);
  };

  useEffect(() => {
    if (open) {
      resetForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, maxAmount]);

  const needsTransactionRef =
    type === "REFUND" && paymentMethod !== "CASH";

  const submit = async () => {
    if (needsTransactionRef && !transactionReference.trim()) {
      setError("Transaction reference is required for this payment method");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await onSubmit({
        type,
        settlementDate: date,
        amount: Number(amount) || 0,
        remarks: remarks.trim().slice(0, MAX_REMARKS) || undefined,
        paymentMethod: type === "REFUND" ? paymentMethod : undefined,
        transactionReference:
          type === "REFUND" && transactionReference.trim()
            ? transactionReference.trim()
            : undefined,
      });
      onOpenChange(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Settlement</DialogTitle>
          <p className="text-xs text-gray-500">
            {creditNote.creditNoteNumber} · max ₹
            {maxAmount.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label className="text-xs text-slate-600">Type</Label>
              <Select
                value={type}
                onValueChange={(v) => setType(v as CreditNoteSettlementType)}
              >
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="REFUND">Refund</SelectItem>
                  <SelectItem value="EXCHANGE">Exchange</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-600">Date</Label>
              <Input
                type="date"
                className="h-9"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs text-slate-600">Amount</Label>
            <Input
              type="number"
              className="h-9"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              min={0}
              max={maxAmount}
              step="0.01"
            />
          </div>

          {type === "REFUND" && (
            <>
              <div className="space-y-1">
                <Label className="text-xs text-slate-600">Payment method</Label>
                <Select
                  value={paymentMethod}
                  onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CASH">Cash</SelectItem>
                    <SelectItem value="UPI">UPI</SelectItem>
                    <SelectItem value="CARD">Card</SelectItem>
                    <SelectItem value="BANK_TRANSFER">Bank transfer</SelectItem>
                    <SelectItem value="CHEQUE">Cheque</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-slate-600">
                  Transaction reference
                  {needsTransactionRef && (
                    <span className="text-red-500"> *</span>
                  )}
                </Label>
                <Input
                  className="h-9"
                  value={transactionReference}
                  onChange={(e) => setTransactionReference(e.target.value)}
                  placeholder={needsTransactionRef ? "Required" : "Optional"}
                />
              </div>
            </>
          )}

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-slate-600">Remarks</Label>
              <span className="text-[11px] text-slate-400">
                {remarks.length}/{MAX_REMARKS}
              </span>
            </div>
            <textarea
              value={remarks}
              onChange={(e) => {
                const value = e.target.value;
                if (value.length <= MAX_REMARKS) setRemarks(value);
              }}
              placeholder="Optional"
              maxLength={MAX_REMARKS}
              className="min-h-[80px] w-full resize-none rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none placeholder:text-slate-400 focus:border-slate-400 focus:ring-1 focus:ring-slate-400"
            />
          </div>

          {error && <p className="text-xs text-red-500">{error}</p>}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="secondary"
            onClick={resetForm}
            disabled={saving}
          >
            Reset
          </Button>
          <Button type="button" size="sm" onClick={submit} disabled={saving}>
            {saving ? "Saving…" : "Confirm settlement"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
