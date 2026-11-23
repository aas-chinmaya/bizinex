"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";

import { Button } from "@/components/ui/button";
import {
  useCancelRFQMutation,
  useGetRFQByIdQuery,
  useMarkInvitationFailedMutation,
  useMarkInvitationSentMutation,
} from "@/modules/purchase/rfqs/services/rfqApi";
import RFQItemsTable from "@/modules/purchase/rfqs/components/Rfqitemstable";
import RFQOverview from "@/modules/purchase/rfqs/components/Rfqoverview";
import RFQVendorInvitations from "@/modules/purchase/rfqs/components/Rfqvendorinvitations";
import { getErrorMessage } from "@/modules/purchase/rfqs/components/rfq.utils";

function RFQDetails() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") ?? "";
  const [actionError, setActionError] = useState("");

  const { data: response, isLoading, isError, error, refetch } =
    useGetRFQByIdQuery(id, { skip: !id });

  const [markSent, { isLoading: isMarkingSent }] = useMarkInvitationSentMutation();
  const [markFailed, { isLoading: isMarkingFailed }] = useMarkInvitationFailedMutation();
  const [cancelRFQ, { isLoading: isCancelling }] = useCancelRFQMutation();

  const rfq = response?.data;
  const busy = isMarkingSent || isMarkingFailed || isCancelling;

  const run = async (action: () => Promise<unknown>) => {
    setActionError("");
    try {
      await action();
      await refetch();
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  const handleMarkSent = (invitationId: string) =>
    run(() => markSent({ rfqId: id, invitationId }).unwrap());

  const handleMarkFailed = (invitationId: string, failureReason: string) =>
    run(() => markFailed({ rfqId: id, invitationId, failureReason }).unwrap());

  const handleCancel = () => {
    if (!rfq) return;
    return run(() => cancelRFQ(id).unwrap());
  };

  if (isLoading) {
    return <div className="p-6 text-gray-500">Loading RFQ details...</div>;
  }

  if (isError || !rfq) {
    return (
      <div className="space-y-4 p-6">
        <h1 className="text-xl font-semibold">Unable to load RFQ</h1>
        <p className="text-sm text-red-600">{getErrorMessage(error)}</p>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => void refetch()}>
            Try again
          </Button>
          <Link href="/purchase/rfqs" className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 font-medium text-white transition-all duration-200 hover:bg-primary/90">
            Back to RFQs
          </Link>
        </div>
      </div>
    );
  }

  const isOpen = rfq.rfqStatus !== "CANCELLED" && rfq.rfqStatus !== "CLOSED";

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <RFQOverview
        rfq={rfq}
        canCancel={isOpen}
        busy={busy}
        isCancelling={isCancelling}
        onCancel={() => void handleCancel()}
      />

      {actionError && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {actionError}
        </div>
      )}

      <RFQItemsTable items={rfq.items} />

      <RFQVendorInvitations
        vendors={rfq.vendors}
        canUpdate={isOpen}
        busy={busy}
        onRefresh={() => void refetch()}
        onMarkSent={(invitationId) => void handleMarkSent(invitationId)}
        onMarkFailed={(invitationId, failureReason) =>
          void handleMarkFailed(invitationId, failureReason)
        }
      />
    </div>
  );
}
export default function RFQDetailsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-gray-500">Loading RFQ details...</div>}>
      <RFQDetails />
    </Suspense>
  );
}