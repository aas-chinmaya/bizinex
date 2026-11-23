"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useGetGRNByIdQuery } from "../services/grnApi";
import { fmtDate, fmtMoney, fmtQty, getApiError, poLabel, vendorLabel } from "../utils/grn.utils";
import GRNActions from "./GRNActions";
import GRNStatusBadge from "./GRNStatusBadge";

const card = "rounded-xl border border-primary/20 bg-surface";

const Field = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div>
    <div className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</div>
    <div className="mt-1 text-sm font-medium text-text">{value || "—"}</div>
  </div>
);

export default function GRNDetail({ id }: { id: string }) {
  const { data: grn, isLoading, error } = useGetGRNByIdQuery(id);

  if (isLoading) return <p className="text-sm text-muted">Loading…</p>;
  if (error || !grn)
    return <p className="text-sm text-red-600">{getApiError(error) || "GRN not found."}</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link
            href="/purchase/grn"
            aria-label="Back to all GRNs"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="mt-4 flex items-center gap-3 text-xl font-semibold text-text">
            {grn.grnNumber} <GRNStatusBadge status={grn.grnStatus} />
          </h1>
        </div>
        <GRNActions grn={grn} />
      </div>

      <div className={`grid gap-5 p-5 sm:grid-cols-3 ${card}`}>
        <Field label="GRN Date" value={fmtDate(grn.grnDate)} />
        <Field label="Vendor" value={vendorLabel(grn.vendor)} />
        <Field label="Purchase Order" value={grn.purchaseOrder ? poLabel(grn.purchaseOrder as any) : ""} />
        <Field label="Supplier Invoice No." value={grn.supplierInvoiceNo} />
        <Field label="Supplier Invoice Date" value={fmtDate(grn.supplierInvoiceDate)} />
        <Field label="Approved At" value={grn.approvedAt ? fmtDate(grn.approvedAt) : ""} />
        <div className="sm:col-span-3"><Field label="Remarks" value={grn.remarks} /></div>
      </div>

      <div className={`overflow-x-auto ${card}`}>
        <table className="min-w-full text-sm text-text">
          <thead className="bg-secondary text-left text-xs font-semibold uppercase text-primary">
            <tr>
              <th className="px-3 py-3">Item</th>
              <th className="px-3 py-3 text-right">Ordered</th>
              <th className="px-3 py-3 text-right">Prev. Recd</th>
              <th className="px-3 py-3 text-right">Received</th>
              <th className="px-3 py-3 text-right">Accepted</th>
              <th className="px-3 py-3 text-right">Rejected</th>
              <th className="px-3 py-3">Batch / Serial</th>
              <th className="px-3 py-3">Expiry</th>
              <th className="px-3 py-3 text-right">Rate</th>
              <th className="px-3 py-3 text-right">Tax %</th>
              <th className="px-3 py-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-primary/10">
            {grn.items?.map((i) => (
              <tr key={i.id} className="hover:bg-secondary/30">
                <td className="px-3 py-2">
                  <div className="font-medium">{i.itemName}</div>
                  <div className="text-xs text-muted">{i.itemCode}</div>
                </td>
                <td className="px-3 py-2 text-right">{fmtQty(i.orderedQty)} {i.unitName}</td>
                <td className="px-3 py-2 text-right">{fmtQty(i.previouslyReceivedQty)}</td>
                <td className="px-3 py-2 text-right">{fmtQty(i.receivedQty)}</td>
                <td className="px-3 py-2 text-right font-medium text-emerald-700">{fmtQty(i.acceptedQty)}</td>
                <td className="px-3 py-2 text-right font-medium text-red-600">{fmtQty(i.rejectedQty)}</td>
                <td className="px-3 py-2">{[i.batchNo, i.serialNo].filter(Boolean).join(" / ") || "—"}</td>
                <td className="px-3 py-2">{fmtDate(i.expiryDate)}</td>
                <td className="px-3 py-2 text-right">{fmtMoney(i.unitPrice)}</td>
                <td className="px-3 py-2 text-right">{fmtQty(i.taxRate)}</td>
                <td className="px-3 py-2 text-right font-medium">{fmtMoney(i.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={`ml-auto w-full max-w-xs space-y-1 p-4 text-sm text-text ${card}`}>
        {[
          ["Total Qty", fmtQty(grn.totalQuantity)],
          ["Sub Total", fmtMoney(grn.subTotal)],
          ["Discount", fmtMoney(grn.discountAmount)],
          ["Taxable", fmtMoney(grn.taxableAmount)],
          ["Tax", fmtMoney(grn.taxAmount)],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between">
            <span className="text-muted">{k}</span>
            <span>{v}</span>
          </div>
        ))}
        <div className="flex justify-between border-t border-primary/20 pt-2 text-base font-semibold text-primary">
          <span>Grand Total</span>
          <span>₹{fmtMoney(grn.grandTotal)}</span>
        </div>
      </div>
    </div>
  );
}