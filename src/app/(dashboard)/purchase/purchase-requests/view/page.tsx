"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useGetPurchaseRequestByIdQuery,
  useUpdatePurchaseRequestStatusMutation,
} from "@/modules/purchase/purchase-requests/services/purchaseRequestApi";
import PurchaseRequestStatusBadge from "@/modules/purchase/purchase-requests/components/PurchaseRequestStatusBadge";

const formatDate = (value?: string | null) => {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN");
};

function PurchaseRequestView() {
const searchParams = useSearchParams();
const id = searchParams.get("id") ?? undefined;

  const { data, isLoading, isError, refetch } = useGetPurchaseRequestByIdQuery(
    id as string,
    { skip: !id }
  );

  const [updateStatus, { isLoading: isUpdating }] =
    useUpdatePurchaseRequestStatusMutation();

  const [rejectionRemarks, setRejectionRemarks] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [actionError, setActionError] = useState("");

  const request = data?.data;

  const handleStatusUpdate = async (
    status: "APPROVED" | "REJECTED",
    remarks?: string
  ) => {
    if (!id) return;

    setActionError("");

    try {
      await updateStatus({
        id,
        status,
        ...(remarks ? { remarks } : {}),
      }).unwrap();

      setShowRejectForm(false);
      setRejectionRemarks("");

      await refetch();
    } catch (error) {
      const apiError = error as {
        data?: { message?: string };
        error?: string;
      };

      setActionError(
        apiError?.data?.message ||
          apiError?.error ||
          `Unable to ${status === "APPROVED" ? "approve" : "reject"} the purchase request.`
      );
    }
  };

  const handleReject = async () => {
    const remarks = rejectionRemarks.trim();

    if (!remarks) {
      setActionError("Please enter a reason for rejecting this request.");
      return;
    }

    await handleStatusUpdate("REJECTED", remarks);
  };

  if (isLoading) {
    return <div className="p-6 text-sm text-gray-500">Loading...</div>;
  }

  if (isError || !request) {
    return (
      <div className="space-y-3 p-6">
        <p className="text-red-600">Unable to load this purchase request.</p>

        <Button type="button" variant="outline" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const canReview = request.status === "PENDING_APPROVAL";

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/purchase/purchase-requests"
            aria-label="Back to purchase requests"
            className="inline-flex items-center text-primary hover:text-muted"
          >
            <ArrowLeft className="h-6 w-6" />
          </Link>

          <h1 className="text-2xl font-semibold">{request.prNo}</h1>

          <PurchaseRequestStatusBadge status={request.status} />
        </div>

        {/* Approve / Reject actions */}
        {canReview && !showRejectForm && (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={isUpdating}
              onClick={() => {
                setActionError("");
                setShowRejectForm(true);
              }}
               className="bg-[#e5383b] text-white"
            >
              Reject
            </Button>

            <Button
              type="button"
              size="sm"
              disabled={isUpdating}
              onClick={() => handleStatusUpdate("APPROVED")}
            >
              {isUpdating ? "Processing..." : "Approve"}
            </Button>
          </div>
        )}
      </div>

      {/* Error message (approve / reject failures) */}
      {actionError && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {actionError}
        </div>
      )}

      {/* Rejection reason (appears only after clicking Reject) */}
      {canReview && showRejectForm && (
        <section className="rounded-lg border border-red-200 bg-red-50/40 p-4">
          <label
            htmlFor="rejectionRemarks"
            className="block text-sm font-medium"
          >
            Rejection reason <span className="text-red-600">*</span>
          </label>

          <textarea
            id="rejectionRemarks"
            value={rejectionRemarks}
            onChange={(event) => setRejectionRemarks(event.target.value)}
            placeholder="Enter the reason for rejecting this request..."
            rows={3}
            maxLength={1000}
            disabled={isUpdating}
            className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
          />

          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isUpdating}
              onClick={() => {
                setShowRejectForm(false);
                setRejectionRemarks("");
                setActionError("");
              }}
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={isUpdating || !rejectionRemarks.trim()}
              onClick={handleReject}
            >
              {isUpdating ? "Rejecting..." : "Confirm Rejection"}
            </Button>
          </div>
        </section>
      )}

      {/* Request details */}
      <section className="rounded-lg border bg-white p-5">
        <h2 className="text-lg font-semibold">Request details</h2>

        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-sm text-muted">Priority</dt>
            <dd className="mt-1 font-medium">{request.priority}</dd>
          </div>

          <div>
            <dt className="text-sm text-muted">Created</dt>
            <dd className="mt-1 font-medium">{formatDate(request.createdAt)}</dd>
          </div>

          <div>
            <dt className="text-sm text-muted">Remarks</dt>
            <dd className="mt-1 font-medium">{request.remarks || "—"}</dd>
          </div>
        </dl>
      </section>

      {/* Required items */}
      <section className="rounded-lg border bg-white p-5">
        <h2 className="text-lg font-semibold">Required items</h2>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted">
                <th className="py-2 pr-4 font-medium">Product code</th>
                <th className="py-2 pr-4 font-medium">Product name</th>
                <th className="py-2 pr-4 font-medium">Quantity</th>
                <th className="py-2 pr-4 font-medium">Required date</th>
                <th className="py-2 font-medium">Remarks</th>
              </tr>
            </thead>

            <tbody>
              {request.items.map((item) => (
                <tr key={item.id} className="border-b last:border-0">
                  <td className="py-2 pr-4">{item.product?.itemCode ?? "—"}</td>
                  <td className="py-2 pr-4">{item.product?.itemName ?? "—"}</td>
                  <td className="py-2 pr-4">{item.requiredQty}</td>
                  <td className="py-2 pr-4">{formatDate(item.requiredDate)}</td>
                  <td className="py-2">{item.remarks || "—"}</td>
                </tr>
              ))}

              {request.items.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-muted">
                    No items found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
export default function PurchaseRequestViewPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-500">Loading...</div>}>
      <PurchaseRequestView />
    </Suspense>
  );
}
