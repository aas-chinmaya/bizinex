"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, } from "@/components/ui/tooltip";
import { Modal, ModalBody, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, } from "@/components/ui/modal";
import { DataTable } from "@/components/data-table/DataTable";
import RFQStatusBadge from "@/modules/purchase/rfqs/components/RFQStatusBadge";

import {
  formatDate,
  type RFQVendor,
} from "@/modules/purchase/rfqs/components/rfq.utils";

type Props = {
  vendors: RFQVendor[];
  canUpdate: boolean;
  busy: boolean;
  onRefresh: () => void;
  onMarkSent: (invitationId: string) => void;
  onMarkFailed: (invitationId: string, failureReason: string) => void;
};

export default function RFQVendorInvitations({
  vendors,
  canUpdate,
  busy,
  onRefresh,
  onMarkSent,
  onMarkFailed,
}: Props) {
  const [failedVendor, setFailedVendor] = useState<RFQVendor | null>(null);
  const [failureReason, setFailureReason] = useState("");

  const closeFailedModal = () => {
    setFailedVendor(null);
    setFailureReason("");
  };

  const handleConfirmFailed = (e: React.FormEvent) => {
    e.preventDefault();

    const reason = failureReason.trim();

    if (!failedVendor || !reason) return;

    onMarkFailed(failedVendor.id, reason);
    closeFailedModal();
  };

  const columns = useMemo<ColumnDef<RFQVendor>[]>(
    () => [
      {
        accessorKey: "vendorName",
        header: "Vendor",
        cell: ({ row }) => (
          <span className="font-medium">
            {row.original.vendorName}
          </span>
        ),
      },
      {
        accessorKey: "vendorEmail",
        header: "Email",
        cell: ({ row }) => row.original.vendorEmail || "—",
      },
      {
        accessorKey: "invitationStatus",
        header: "Invitation status",
        cell: ({ row }) => (
          <RFQStatusBadge status={row.original.invitationStatus} />
        ),
      },
      {
        accessorKey: "sentAt",
        header: "Sent at",
        cell: ({ row }) =>
          row.original.sentAt
            ? formatDate(row.original.sentAt)
            : "—",
      },
      {
        accessorKey: "failureReason",
        header: "Failure reason",
        cell: ({ row }) => (
          <span className="block max-w-56 whitespace-normal text-red-600">
            {row.original.failureReason || "—"}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const vendor = row.original;

          if (
            !canUpdate ||
            vendor.invitationStatus === "CANCELLED"
          ) {
            return (
              <span className="text-xs text-gray-400">
                No actions
              </span>
            );
          }

          return (
            <div className="flex flex-wrap gap-2">
              {vendor.invitationStatus !== "SENT" && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() => onMarkSent(vendor.id)}
                  className="h-7 border-green-300 px-2 text-xs text-green-700"
                >
                  Mark sent
                </Button>
              )}

              {vendor.invitationStatus !== "FAILED" && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() => setFailedVendor(vendor)}
                  className="h-7 border-red-300 px-2 text-xs text-red-700"
                >
                  Mark failed
                </Button>
              )}
            </div>
          );
        },
      },
    ],
    [canUpdate, busy, onMarkSent, onMarkFailed]
  );

  return (
    <section className="rounded-lg border bg-white p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">
            Vendor invitations
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {vendors.length} vendor(s) selected
          </p>
        </div>

        {/* Refresh Status Icon with Tooltip */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onRefresh}
                disabled={busy}
                aria-label="Refresh Status"
                className="border-none bg-transparent shadow-none hover:bg-transparent focus-visible:ring-0">
                <RefreshCw
                  className={`h-4 w-4 ${busy ? "animate-spin" : ""
                    }`}
                />
              </Button>
            </TooltipTrigger>

            <TooltipContent>
              <p>Refresh Status</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      {/* Vendor Invitations Table */}
      <div className="mt-4">
        <DataTable
          columns={columns}
          data={vendors}
          page={1}
          pageSize={Math.max(vendors.length, 1)}
          emptyMessage="No vendors associated with this RFQ."
        />
      </div>

      {/* Mark Failed Modal */}
      <Modal
        open={failedVendor !== null}
        onOpenChange={(open) => {
          if (!open) closeFailedModal();
        }}
      >
        <ModalContent>
          <form onSubmit={handleConfirmFailed}>
            <ModalHeader className="pr-14">
              <ModalTitle>
                Mark invitation as failed
              </ModalTitle>

              <ModalDescription>
                {failedVendor
                  ? `Enter the reason the invitation to ${failedVendor.vendorName} failed.`
                  : ""}
              </ModalDescription>
            </ModalHeader>

            <ModalBody>
              <label
                htmlFor="failure-reason"
                className="text-sm font-medium text-gray-700"
              >
                Failure reason
              </label>

              <textarea
                id="failure-reason"
                value={failureReason}
                onChange={(e) => setFailureReason(e.target.value)}
                rows={4}
                autoFocus
                placeholder="e.g. Email bounced, vendor unreachable"
                className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
              />
            </ModalBody>

            <ModalFooter>
              <Button
                type="submit"
                variant="danger"
                size="sm"
                disabled={busy || !failureReason.trim()}
              >
                Mark failed
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
    </section>
  );
}