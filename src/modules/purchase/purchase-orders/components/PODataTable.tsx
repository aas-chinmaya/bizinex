"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import PORowActions from "@/modules/purchase/purchase-orders/components/PORowActions";
import { DataTable } from "@/components/data-table/DataTable";
import POStatusBadge from "@/modules/purchase/purchase-orders/components/Postatusbadge";
import type { PurchaseOrder } from "@/modules/purchase/purchase-orders/types/Purchaseorder.types";

interface PODataTableProps {
  data: PurchaseOrder[];
  page: number;
  pageSize: number;
}

const fmtDate = (d?: string | null) =>
  d ? new Date(d).toLocaleDateString("en-IN") : "—";

const fmtMoney = (v: string | number, c = "INR") =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: c }).format(
    Number(v)
  );

export default function PODataTable({ data, page, pageSize }: PODataTableProps) {
  const columns = useMemo<ColumnDef<PurchaseOrder>[]>(
    () => [
      {
        accessorKey: "poNumber",
        header: "PO Number",
        cell: ({ row }) => (
          <Link
            href={`/purchase/purchase-orders/view?id=${row.original.id}`}
            className="font-medium text-blue-600 hover:underline"
          >
            {row.original.poNumber}
          </Link>
        ),
      },
      {
        accessorKey: "poDate",
        header: "PO Date",
        cell: ({ row }) => fmtDate(row.original.poDate),
      },
      {
        id: "vendor",
        header: "Vendor",
        cell: ({ row }) => {
          const v = row.original.vendor;
          return v?.vendorName?.trim() ?? v?.name ?? v?.companyName ?? row.original.vendorId;
        },
      },
      {
        accessorKey: "expectedDeliveryDate",
        header: "Delivery By",
        cell: ({ row }) => fmtDate(row.original.expectedDeliveryDate),
      },
      {
        accessorKey: "grandTotal",
        header: "Total",
        cell: ({ row }) => (
          <span className="tabular-nums">
            {fmtMoney(row.original.grandTotal, row.original.currency)}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <POStatusBadge status={row.original.status} />,
      },
      {                                                    // ← add from here
        id: "actions",
        header: "Actions",
        cell: ({ row }) => <PORowActions po={row.original} />,
      },    
    ],
    []
  );

  return (
    <DataTable
      columns={columns}
      data={data}
      page={page}
      pageSize={pageSize}
      emptyMessage="No purchase orders found."
    />
  );
}