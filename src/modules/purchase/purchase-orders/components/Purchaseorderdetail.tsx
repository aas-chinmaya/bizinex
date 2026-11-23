"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal"; // adjust path to where modal.tsx lives
import {
  getApiErrorMessage,
  useApprovePurchaseOrderMutation,
  useCancelPurchaseOrderMutation,
  useGetPurchaseOrderByIdQuery,
  useRejectPurchaseOrderMutation,
  useSubmitPurchaseOrderMutation,
} from "@/modules/purchase/purchase-orders/services/Purchaseorderapi";
import POStatusBadge from "@/modules/purchase/purchase-orders/components/Postatusbadge";
import { ArrowLeft } from "lucide-react";

const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString("en-IN") : "—");

const dangerOutline =
  "border-red-300 text-red-700 hover:!border-red-300 hover:!bg-red-50 hover:!text-red-700";

const linkOutlineSm =
  "inline-flex h-9 items-center justify-center rounded-lg border border-gray-300 bg-white px-3 text-sm font-medium text-gray-900 transition-all duration-200 hover:border-primary hover:bg-primary/5 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary/30";

const textareaClass =
  "w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none";

export default function PurchaseOrderDetail({ id }: { id: string }) {
  const { data, isLoading, isError } = useGetPurchaseOrderByIdQuery(id);
  const [submitPo, { isLoading: submitting }] = useSubmitPurchaseOrderMutation();
  const [approvePo, { isLoading: approving }] = useApprovePurchaseOrderMutation();
  const [rejectPo, { isLoading: rejecting }] = useRejectPurchaseOrderMutation();
  const [cancelPo, { isLoading: cancelling }] = useCancelPurchaseOrderMutation();

  const [error, setError] = useState("");

  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState("");

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  const po = data?.data;
  if (isLoading) return <p className="p-6 text-slate-500">Loading purchase order…</p>;
  if (isError || !po) return <p className="p-6 text-red-600">Couldn’t load this purchase order.</p>;

  const money = (v: string | number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: po.currency }).format(Number(v));

  const run = async (fn: () => Promise<unknown>) => {
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(getApiErrorMessage(e));
    }
  };

  const busy = submitting || approving || rejecting || cancelling;
  const canEdit = po.status === "DRAFT" || po.status === "REJECTED";
  const canCancel = ["DRAFT", "PENDING_APPROVAL", "APPROVED", "REJECTED"].includes(po.status);
  const vendorName = po.vendor?.name ?? po.vendor?.vendorName ?? po.vendor?.companyName ?? po.vendorId;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="space-y-4">
        <Link
          href="/purchase/purchase-orders"
          className="inline-flex items-center gap-1.5 text-sm text-primary hover:text-muted"
        >
          <ArrowLeft className="h-6 w-6" />
        </Link>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold text-slate-900">{po.poNumber}</h1>
              <POStatusBadge status={po.status} />
            </div>
            <p className="mt-1 text-sm text-slate-500">
              {vendorName} · {fmtDate(po.poDate)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            {canCancel && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => setCancelOpen(true)}
                className={dangerOutline}
              >
                Cancel PO
              </Button>
            )}

            {po.status === "PENDING_APPROVAL" && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => setRejectOpen(true)}
                className={dangerOutline}
              >
                Reject
              </Button>
            )}

            {canEdit && (
              <Link href={`/purchase/purchase-orders/edit?id=${po.id}`} className={linkOutlineSm}>
                Edit
              </Link>
            )}

            {canEdit && (
              <Button
                type="button"
                size="sm"
                disabled={busy}
                onClick={() => run(() => submitPo(po.id).unwrap())}
              >
                {submitting ? "Submitting…" : "Submit for approval"}
              </Button>
            )}

            {po.status === "PENDING_APPROVAL" && (
              <Button
                type="button"
                size="sm"
                disabled={busy}
                onClick={() => run(() => approvePo(po.id).unwrap())}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                {approving ? "Approving…" : "Approve"}
              </Button>
            )}
          </div>
        </div>
      </div>

      {error && !cancelOpen && !rejectOpen && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {po.rejectedReason && (po.status === "REJECTED" || po.status === "DRAFT") && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <strong>Rejected:</strong> {po.rejectedReason}
        </div>
      )}

      {po.status === "CANCELLED" && po.cancelledReason && (
        <div className="rounded-md border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-800">
          <strong>Cancelled:</strong> {po.cancelledReason}
        </div>
      )}

      <section className="grid gap-4 rounded-lg border border-slate-200 bg-white p-5 text-sm md:grid-cols-3">
        <Info k="Expected delivery" v={fmtDate(po.expectedDeliveryDate)} />
        <Info k="Vendor quotation" v={po.vendorQuotationNumber || "—"} />
        <Info k="Quotation date" v={fmtDate(po.vendorQuotationDate)} />
        <Info k="Payment terms" v={po.paymentTerms || "—"} />
        <Info k="Delivery terms" v={po.deliveryTerms || "—"} />
        <Info k="Currency" v={po.currency} />
        <Info k="Delivery address" v={po.deliveryAddress || "—"} />
        <Info k="Billing address" v={po.billingAddress || "—"} />
        <Info k="Terms and conditions" v={po.termsAndConditions || "—"} />
        {po.submittedAt && <Info k="Submitted on" v={fmtDate(po.submittedAt)} />}
        {po.approvedAt && <Info k="Approved on" v={fmtDate(po.approvedAt)} />}
      </section>

      <section className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Item</th>
              <th className="px-4 py-3 text-right font-medium">Ordered</th>
              <th className="px-4 py-3 text-right font-medium">Received</th>
              <th className="px-4 py-3 text-right font-medium">Unit price</th>
              <th className="px-4 py-3 text-right font-medium">Discount</th>
              <th className="px-4 py-3 text-right font-medium">Tax</th>
              <th className="px-4 py-3 text-right font-medium">Line total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {po.items.map((i) => (
              <tr key={i.id}>
                <td className="px-4 py-3">
                  <div className="font-medium">{i.itemName}</div>
                  <div className="text-xs text-slate-500">
                    {i.itemCode}
                    {i.hsnSacCode ? ` · HSN/SAC ${i.hsnSacCode}` : ""}
                  </div>
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {Number(i.orderedQty)} {i.unitName}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">{Number(i.receivedQty ?? 0)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{money(i.unitPrice)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{Number(i.discountPercent ?? 0)}%</td>
                <td className="px-4 py-3 text-right tabular-nums">{Number(i.taxRate ?? 0)}%</td>
                <td className="px-4 py-3 text-right tabular-nums">{money(i.lineTotal ?? 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="ml-auto w-full max-w-sm space-y-2 rounded-lg border border-slate-200 bg-white p-5 text-sm">
        <Total k="Subtotal" v={money(po.subtotal)} />
        <Total k="Discount" v={`− ${money(po.discountAmount)}`} />
        <Total k="Taxable amount" v={money(po.taxableAmount)} />
        <Total k="Tax" v={money(po.taxAmount)} />
        <Total k="Shipping" v={money(po.shippingCharges)} />
        <Total k="Other charges" v={money(po.otherCharges)} />
        <Total k="Round off" v={money(po.roundOffAmount)} />
        <div className="flex justify-between border-t pt-2 text-base font-semibold">
          <span>Grand total</span>
          <span className="tabular-nums">{money(po.grandTotal)}</span>
        </div>
      </section>

      {/* Cancel PO modal */}
      <Modal
        open={cancelOpen}
        onOpenChange={(open) => {
          setCancelOpen(open);
          if (!open) {
            setCancelReason("");
            setError("");
          }
        }}
      >
        <ModalContent>
          <ModalHeader className="pr-14">
            <ModalTitle>Cancel {po.poNumber}</ModalTitle>
          </ModalHeader>

          <ModalBody className="space-y-3">
            {error && (
              <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}
            <textarea
              rows={4}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Reason for cancellation"
              className={textareaClass}
            />
          </ModalBody>

          <ModalFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setCancelOpen(false);
                setCancelReason("");
                setError("");
              }}
            >
              Keep order
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={!cancelReason.trim() || cancelling}
              onClick={() =>
                run(async () => {
                  await cancelPo({ id: po.id, reason: cancelReason.trim() }).unwrap();
                  setCancelOpen(false);
                  setCancelReason("");
                })
              }
            >
              {cancelling ? "Cancelling…" : "Cancel order"}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Reject PO modal */}
      <Modal
        open={rejectOpen}
        onOpenChange={(open) => {
          setRejectOpen(open);
          if (!open) {
            setReason("");
            setError("");
          }
        }}
      >
        <ModalContent>
          <ModalHeader className="pr-14">
            <ModalTitle>Reject {po.poNumber}</ModalTitle>
            <ModalDescription>
              The creator will see this reason and can revise and resubmit.
            </ModalDescription>
          </ModalHeader>

          <ModalBody className="space-y-3">
            {error && (
              <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}
            <textarea
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Reason for rejection"
              className={textareaClass}
            />
          </ModalBody>

          <ModalFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setRejectOpen(false);
                setReason("");
                setError("");
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={!reason.trim() || rejecting}
              onClick={() =>
                run(async () => {
                  await rejectPo({ id: po.id, reason: reason.trim() }).unwrap();
                  setRejectOpen(false);
                  setReason("");
                })
              }
            >
              {rejecting ? "Rejecting…" : "Reject order"}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}

const Info = ({ k, v }: { k: string; v: string }) => (
  <div>
    <div className="text-slate-500">{k}</div>
    <div className="whitespace-pre-line text-slate-900">{v}</div>
  </div>
);

const Total = ({ k, v }: { k: string; v: string }) => (
  <div className="flex justify-between">
    <span className="text-slate-600">{k}</span>
    <span className="tabular-nums">{v}</span>
  </div>
);