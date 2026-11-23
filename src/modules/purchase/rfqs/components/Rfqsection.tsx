"use client";

import { Label } from "@/components/ui/label";
import type { PurchaseRequest } from "@/modules/purchase/purchase-requests/types/purchaseRequest.types";
import RFQRequestedItemsTable from "@/modules/purchase/rfqs/components/RFQRequestedItemsTable";

interface RFQSectionProps {
  requests: PurchaseRequest[];
  selectedId: string;
  onSelect: (id: string) => void;
  isLoadingRequests: boolean;
  requestsError: boolean;
  selectedRequest?: PurchaseRequest;
  isLoadingDetails: boolean;
  disabled?: boolean;
}

export default function RFQSection({
  requests,
  selectedId,
  onSelect,
  isLoadingRequests,
  requestsError,
  selectedRequest,
  isLoadingDetails,
  disabled,
}: RFQSectionProps) {
  const items = selectedRequest?.items ?? [];

  return (
    <section className="space-y-4 rounded-lg border bg-white p-5">
      <h2 className="text-lg font-semibold">Purchase Request</h2>

      <div>
        <Label htmlFor="purchaseRequest">Approved Purchase Request *</Label>

        <select
          id="purchaseRequest"
          value={selectedId}
          onChange={(event) => onSelect(event.target.value)}
          required
          disabled={isLoadingRequests || disabled}
          className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
        >
          <option value="">
            {isLoadingRequests
              ? "Loading Purchase Requests..."
              : "Select Purchase Request"}
          </option>

          {requests.map((request) => (
            <option key={request.id} value={request.id}>
              {request.prNo}
            </option>
          ))}
        </select>

        {!isLoadingRequests && !requestsError && requests.length === 0 && (
          <p className="mt-1 text-sm text-muted">
            No approved Purchase Requests are available.
          </p>
        )}
      </div>

      {selectedId && (
        <div className="space-y-3 rounded-md border p-4">
          <h3 className="font-medium">Requested items</h3>

          {isLoadingDetails ? (
            <p className="text-sm text-muted">Loading request items...</p>
          ) : selectedRequest ? (
            <>
              <p className="text-sm text-muted">
                Request: {selectedRequest.prNo}
              </p>

              {items.length === 0 ? (
                <p className="text-sm text-muted">
                  This Purchase Request has no items.
                </p>
              ) : (
                <RFQRequestedItemsTable items={items} />
              )}
            </>
          ) : (
            <p className="text-sm text-red-600">
              Unable to load Purchase Request details.
            </p>
          )}
        </div>
      )}
    </section>
  );
}