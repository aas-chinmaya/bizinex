
"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@/components/data-table/DataTable";
import RFQStatusBadge from "@/modules/purchase/rfqs/components/RFQStatusBadge";
import RFQRowActions from "@/modules/purchase/rfqs/components/RFQRowActions";
import type { RFQStatus } from "@/modules/purchase/rfqs/types/rfq.types";

interface RFQDataTableProps<TVendor> {
  data: {
    id: string;
    rfqNumber: string;
    purchaseRequestId: string;
    rfqDate: string;
    submissionDeadline: string;
    rfqStatus: RFQStatus;
    vendors: (TVendor & {
      invitationStatus: string;
    })[];
  }[];
  page: number;
  pageSize: number;
  isBusy: boolean;
  onCancel: (id: string, rfqNumber: string) => void;
}

export default function RFQDataTable<TVendor>({
  data,
  page,
  pageSize,
  isBusy,
  onCancel,
}: RFQDataTableProps<TVendor>) {
  type RFQ = (typeof data)[number];

  const columns = useMemo<ColumnDef<RFQ>[]>(
    () => [
      {
        accessorKey: "rfqNumber",
        header: "RFQ Number",
        cell: ({ row }) => (
          <Link
            href={`/purchase/rfqs/${row.original.id}`}
            className="font-medium text-blue-600 hover:underline"
          >
            {row.original.rfqNumber}
          </Link>
        ),
      },
      {
        accessorKey: "purchaseRequestId",
        header: "PR No.",
        cell: ({ row }) => (
          <span className="font-medium">
            {row.original.purchaseRequestId}
          </span>
        ),
      },
      {
        accessorKey: "rfqDate",
        header: "RFQ Date",
        cell: ({ row }) =>
          new Date(row.original.rfqDate).toLocaleDateString("en-IN"),
      },
      {
        accessorKey: "submissionDeadline",
        header: "Deadline",
        cell: ({ row }) =>
          new Date(row.original.submissionDeadline).toLocaleString("en-IN"),
      },
      {
        id: "vendors",
        header: "Vendors",
        cell: ({ row }) => {
          const vendors = row.original.vendors ?? [];

          const sentCount = vendors.filter(
            (vendor) => vendor.invitationStatus === "SENT"
          ).length;

          const failedCount = vendors.filter(
            (vendor) => vendor.invitationStatus === "FAILED"
          ).length;

          return (
            <div>
              <div>{vendors.length} selected</div>
              <div className="mt-1 text-xs text-gray-500">
                {sentCount} sent · {failedCount} failed
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "rfqStatus",
        header: "Status",
        cell: ({ row }) => (
          <RFQStatusBadge status={row.original.rfqStatus} />
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <RFQRowActions
            rfq={row.original}
            isBusy={isBusy}
            onCancel={onCancel}
          />
        ),
      },
    ],
    [isBusy, onCancel]
  );

  return (
    <DataTable
      columns={columns}
      data={data}
      page={page}
      pageSize={pageSize}
      emptyMessage="No RFQs found."
    />
  );
}
