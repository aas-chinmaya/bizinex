"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import RFQStatusBadge from "@/modules/purchase/rfqs/components/RFQStatusBadge";
import { formatDate, type RFQDetails } from "@/modules/purchase/rfqs/components/rfq.utils";

type Props = {
  rfq: RFQDetails;
  canCancel: boolean;
  busy: boolean;
  isCancelling: boolean;
  onCancel: () => void;
};

export default function RFQOverview({ rfq, canCancel, busy, isCancelling, onCancel }: Props) {
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  const handleConfirmCancel = () => {
    onCancel();
    setIsCancelModalOpen(false);
  };

  return (
    <>
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <Link href="/purchase/rfqs" className="inline-flex items-center text-primary hover:text-muted">
            <ArrowLeft className="h-6 w-6" />
          </Link>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold">{rfq.rfqNumber}</h1>
            <RFQStatusBadge status={rfq.rfqStatus} />
          </div>

          <p className="mt-1 text-sm text-gray-500">
            RFQ details and vendor invitation tracking
          </p>
        </div>

        {canCancel && (
          <>
            <Button
              variant="danger"
              size="sm"
              disabled={busy}
              onClick={() => setIsCancelModalOpen(true)}
            >
              {isCancelling ? "Cancelling..." : "Cancel RFQ"}
            </Button>

            <Modal open={isCancelModalOpen} onOpenChange={setIsCancelModalOpen}>
              <ModalContent>
                <ModalHeader>
                  <ModalTitle>Cancel {rfq.rfqNumber}?</ModalTitle>
                </ModalHeader>

                <ModalBody>
                  <p className="text-sm text-gray-700">
                    This action cannot be undone. Vendors who were already
                    invited will not be notified automatically.
                  </p>
                </ModalBody>

                <ModalFooter>
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={busy}
                    onClick={handleConfirmCancel}
                  >
                    {isCancelling ? "Cancelling..." : "Cancel"}
                  </Button>
                </ModalFooter>
              </ModalContent>
            </Modal>
          </>
        )}
      </div>

      {/* Summary cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <InfoCard label="Purchase Request" value={rfq.purchaseRequest?.prNo || "N/A"} />
        <InfoCard label="RFQ date" value={formatDate(rfq.rfqDate)} />
        <InfoCard label="Submission deadline" value={formatDate(rfq.submissionDeadline)} />
        <InfoCard label="Currency" value={rfq.currency} />
      </section>

      {/* Quotation details */}
      <section className="rounded-lg border bg-white p-5">
        <h2 className="text-lg font-semibold">Quotation details</h2>

        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <Detail label="Delivery address" value={rfq.deliveryAddress} />
          <Detail label="Payment terms" value={rfq.paymentTerms} />
          <Detail label="Delivery terms" value={rfq.deliveryTerms} />
          <Detail label="Terms and conditions" value={rfq.termsAndConditions} />
        </dl>
      </section>
    </>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-2 break-words font-medium">{value}</p>
    </div>
  );
}

function Detail({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <dt className="text-sm text-gray-500">{label}</dt>
      <dd className="mt-1 whitespace-pre-wrap text-sm">{value?.trim() || "—"}</dd>
    </div>
  );
}