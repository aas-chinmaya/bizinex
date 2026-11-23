"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import {
  useCreateGRNMutation,
  useGetApprovedPOsQuery,
  useGetReceivedQtyByPOQuery,
  useUpdateGRNMutation,
} from "../services/grnApi";
import type { GRN, GRNPayload, POForGRN } from "../types/grn.types";
import { fmtMoney, getApiError, poLabel, toDateInput, vendorLabel } from "../utils/grn.utils";
import { useGetPurchaseOrderByIdQuery } from "@/modules/purchase/purchase-orders";
import { ArrowLeft } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "@/components/ui/select";

interface Row {
  purchaseOrderItemId: string;
  itemName: string;
  itemCode: string;
  unitName: string;
  ordered: number;
  previouslyReceived: number;
  pending: number;
  unitPrice: number;
  discountPercent: number;
  taxRate: number;
  receivedQty: string;
  rejectedQty: string;
  batchNo: string;
  serialNo: string;
  expiryDate: string;
  remarks: string;
}

const field =
  "px-3 py-1.5 text-sm bg-surface text-text border-primary/40 " +
  "placeholder:text-muted hover:border-primary/70 " +
  "disabled:bg-secondary disabled:text-muted disabled:border-primary/10";

const selectTrigger =
  "mt-1 w-full bg-surface text-text border-primary/40 hover:border-primary/70 " +
  "disabled:bg-secondary disabled:text-muted disabled:border-primary/10";

const labelClass = "text-sm font-medium text-text";
const card = "rounded-xl border border-primary/20 bg-surface";

const num = (v: string) => (v === "" ? 0 : Number(v));

export default function GRNForm({ initial }: { initial?: GRN }) {
  const router = useRouter();
  const isEdit = !!initial;

  const [purchaseOrderId, setPurchaseOrderId] = useState(initial?.purchaseOrderId ?? "");
  const [grnDate, setGrnDate] = useState(toDateInput(initial?.grnDate) || new Date().toISOString().slice(0, 10));
  const [invoiceNo, setInvoiceNo] = useState(initial?.supplierInvoiceNo ?? "");
  const [invoiceDate, setInvoiceDate] = useState(toDateInput(initial?.supplierInvoiceDate));
  const [remarks, setRemarks] = useState(initial?.remarks ?? "");
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");

  // approved POs for the dropdown (create mode only)
  const { data: pos = [] } = useGetApprovedPOsQuery(undefined, { skip: isEdit });

  // selected PO with its items (existing PO module hook)
  const {
    data: poRes,
    isFetching: poFetching,
    error: poError,
  } = useGetPurchaseOrderByIdQuery(purchaseOrderId, { skip: !purchaseOrderId });
  const po = poRes?.data as unknown as POForGRN | undefined;

  // previously received qty per PO item (approved GRNs only)
  const { data: received, isFetching: recvFetching } = useGetReceivedQtyByPOQuery(purchaseOrderId, {
    skip: !purchaseOrderId,
  });
  const poLoading = poFetching || recvFetching;

  const [createGRN, { isLoading: creating }] = useCreateGRNMutation();
  const [updateGRN, { isLoading: updating }] = useUpdateGRNMutation();
  const saving = creating || updating;

  // build item rows whenever the PO loads (merge saved values when editing)
  useEffect(() => {
    if (!po || !received) return;
    setRows(
      (po.items ?? []).map((it) => {
        const saved = initial?.items?.find((x) => x.purchaseOrderItemId === it.id);
        const prev = received[it.id] ?? 0;
        return {
          purchaseOrderItemId: it.id,
          itemName: it.itemName,
          itemCode: it.itemCode ?? "",
          unitName: it.unitName ?? "",
          ordered: Number(it.orderedQty),
          previouslyReceived: prev,
          pending: Math.max(Number(it.orderedQty) - prev, 0),
          unitPrice: Number(it.unitPrice),
          discountPercent: Number(it.discountPercent ?? 0),
          taxRate: Number(it.taxRate ?? 0),
          receivedQty: saved ? String(Number(saved.receivedQty)) : "",
          rejectedQty: saved ? String(Number(saved.rejectedQty)) : "",
          batchNo: saved?.batchNo ?? "",
          serialNo: saved?.serialNo ?? "",
          expiryDate: toDateInput(saved?.expiryDate),
          remarks: saved?.remarks ?? "",
        };
      })
    );
  }, [po, received, initial]);

  const patch = (i: number, p: Partial<Row>) =>
    setRows((rs) => rs.map((r, idx) => (idx === i ? { ...r, ...p } : r)));

  // preview only: backend recalculates authoritative totals
  const totals = useMemo(() => {
    let qty = 0, sub = 0, disc = 0, tax = 0;
    for (const r of rows) {
      const rec = num(r.receivedQty);
      if (rec <= 0) continue;
      const s = rec * r.unitPrice;
      const d = (s * r.discountPercent) / 100;
      qty += rec;
      sub += s;
      disc += d;
      tax += ((s - d) * r.taxRate) / 100;
    }
    return { qty, sub, disc, tax, grand: sub - disc + tax };
  }, [rows]);

  const submit = async () => {
    setError("");
    if (!purchaseOrderId) return setError("Select a purchase order.");

    const picked = rows.filter((r) => num(r.receivedQty) > 0);
    if (!picked.length) return setError("Enter a received quantity for at least one item.");

    for (const r of picked) {
      const rec = num(r.receivedQty), rej = num(r.rejectedQty);
      if (rec > r.pending) return setError(`${r.itemName}: received quantity exceeds pending (${r.pending}).`);
      if (rej < 0 || rej > rec) return setError(`${r.itemName}: rejected quantity must be between 0 and received.`);
    }

    const payload: GRNPayload = {
      purchaseOrderId,
      grnDate: grnDate || undefined,
      supplierInvoiceNo: invoiceNo || undefined,
      supplierInvoiceDate: invoiceDate || undefined,
      remarks: remarks || undefined,
      items: picked.map((r) => {
        const rec = num(r.receivedQty), rej = num(r.rejectedQty);
        return {
          purchaseOrderItemId: r.purchaseOrderItemId,
          receivedQty: rec,
          rejectedQty: rej,
          acceptedQty: rec - rej, // backend requires accepted + rejected = received
          batchNo: r.batchNo || undefined,
          serialNo: r.serialNo || undefined,
          expiryDate: r.expiryDate || undefined,
          remarks: r.remarks || undefined,
        };
      }),
    };

    try {
      const saved = isEdit
        ? await updateGRN({ id: initial!.id, data: payload }).unwrap()
        : await createGRN(payload).unwrap();
      router.push(`/purchase/grn/view?id=${saved.id}`);
    } catch (e) {
      setError(getApiError(e));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link href="/purchase/grn" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <h1 className="mt-6 text-xl font-semibold text-text">
          {isEdit ? `Edit ${initial!.grnNumber}` : "New Goods Receipt Note"}
        </h1>
        {isEdit && initial!.grnStatus === "REJECTED" && (
          <p className="mt-1 text-sm text-amber-700">Saving will move this GRN back to Draft.</p>
        )}
      </div>

      <div className={`grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4 ${card}`}>
        <div className={`${labelClass} sm:col-span-2`}>
          Purchase Order <span className="text-red-500">*</span>
          <Select
            value={purchaseOrderId}
            disabled={isEdit}
            onValueChange={(value) => {
              setPurchaseOrderId(value);
              setRows([]);
            }}
          >
            <SelectTrigger className={selectTrigger}>
              <SelectValue placeholder="Select approved PO…" />
            </SelectTrigger>
            <SelectContent>
              {isEdit && (
                <SelectItem value={purchaseOrderId}>
                  {poLabel(po ?? { id: purchaseOrderId })}
                </SelectItem>
              )}
              {pos.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {poLabel(p)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <label className={labelClass}>
          GRN Date
          <Input type="date" className={`${field} mt-1`} value={grnDate} onChange={(e) => setGrnDate(e.target.value)} />
        </label>

        <div className={labelClass}>
          Vendor
          <div className="mt-1 rounded-lg border border-primary/20 bg-secondary px-3 py-1.5 text-sm font-normal text-text">
            {vendorLabel(po?.vendor) || "—"}
          </div>
        </div>

        <label className={labelClass}>
          Supplier Invoice No.
          <Input className={`${field} mt-1`} value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} />
        </label>

        <label className={labelClass}>
          Supplier Invoice Date
          <Input type="date" className={`${field} mt-1`} value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} />
        </label>

        <label className={`${labelClass} sm:col-span-2`}>
          Remarks
          <Input className={`${field} mt-1`} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
        </label>
      </div>

      {poLoading && <p className="text-sm text-muted">Loading PO items…</p>}
      {!!poError && <p className="text-sm text-red-600">{getApiError(poError)}</p>}

      {rows.length > 0 && (
        <div className={`overflow-x-auto ${card}`}>
          <table className="min-w-full text-sm text-text">
            <thead className="bg-secondary text-left text-xs font-semibold uppercase text-primary">
              <tr>
                <th className="px-3 py-3">Item</th>
                <th className="px-3 py-3 text-right">Ordered</th>
                <th className="px-3 py-3 text-right">Pending</th>
                <th className="w-28 px-3 py-3">Received</th>
                <th className="w-28 px-3 py-3">Rejected</th>
                <th className="px-3 py-3 text-right">Accepted</th>
                <th className="w-44 px-3 py-3">Batch</th>
                <th className="w-44 px-3 py-3">Serial</th>
                <th className="w-36 px-3 py-3">Expiry</th>
                <th className="w-56 px-3 py-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {rows.map((r, i) => {
                const done = r.pending <= 0;
                const accepted = Math.max(num(r.receivedQty) - num(r.rejectedQty), 0);
                return (
                  <tr key={r.purchaseOrderItemId} className={done ? "bg-secondary/50 text-muted" : "hover:bg-secondary/30"}>
                    <td className="px-3 py-2">
                      <div className="font-medium">{r.itemName}</div>
                      <div className="text-xs text-muted">{r.itemCode}</div>
                    </td>
                    <td className="px-3 py-2 text-right">{r.ordered} {r.unitName}</td>
                    <td className="px-3 py-2 text-right font-medium">{r.pending}</td>
                    <td className="px-3 py-2">
                      <Input
                        type="number" min={0} max={r.pending} step="any" disabled={done} className={field}
                        value={r.receivedQty} onChange={(e) => patch(i, { receivedQty: e.target.value })}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <Input
                        type="number" min={0} step="any" disabled={done} className={field}
                        value={r.rejectedQty} onChange={(e) => patch(i, { rejectedQty: e.target.value })}
                      />
                    </td>
                    <td className="px-3 py-2 text-right font-medium">{accepted}</td>
                    <td className="px-3 py-2">
                      <Input disabled={done} className={`${field} w-full`} value={r.batchNo} onChange={(e) => patch(i, { batchNo: e.target.value })} />
                    </td>
                    <td className="px-3 py-2">
                      <Input disabled={done} className={`${field} w-full`} value={r.serialNo} onChange={(e) => patch(i, { serialNo: e.target.value })} />
                    </td>
                    <td className="px-3 py-2">
                      <Input type="date" disabled={done} className={field} value={r.expiryDate} onChange={(e) => patch(i, { expiryDate: e.target.value })} />
                    </td>
                    <td className="px-3 py-2">
                      <Input disabled={done} className={`${field} w-full`} value={r.remarks} onChange={(e) => patch(i, { remarks: e.target.value })} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {rows.length > 0 && (
        <div className={`ml-auto w-full max-w-xs space-y-1 p-4 text-sm text-text ${card}`}>
          <div className="flex justify-between"><span className="text-muted">Total Qty</span><span>{totals.qty}</span></div>
          <div className="flex justify-between"><span className="text-muted">Sub Total</span><span>{fmtMoney(totals.sub)}</span></div>
          <div className="flex justify-between"><span className="text-muted">Discount</span><span>{fmtMoney(totals.disc)}</span></div>
          <div className="flex justify-between"><span className="text-muted">Tax</span><span>{fmtMoney(totals.tax)}</span></div>
          <div className="flex justify-between border-t border-primary/20 pt-2 font-semibold text-primary">
            <span>Grand Total (est.)</span><span>₹{fmtMoney(totals.grand)}</span>
          </div>
        </div>
      )}

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <div className="ml-auto flex w-full max-w-xs gap-2">
        <button
          disabled={saving || rows.length === 0}
          onClick={submit}
          className="flex-1 rounded-lg bg-primary px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary/90 disabled:opacity-50"
        >
          {saving ? "Saving…" : isEdit ? "Save Changes" : "Save as Draft"}
        </button>
        <Link
          href="/purchase/grn"
          className="flex-1 rounded-lg border border-primary/40 bg-surface px-5 py-2 text-center text-sm font-medium text-primary hover:bg-secondary"
        >
          Cancel
        </Link>
      </div>
    </div>
  );
}