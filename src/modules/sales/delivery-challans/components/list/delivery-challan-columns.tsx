"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui";
import type { DeliveryChallan } from "../../types/delivery-challan.types";
import DeliveryChallanActions from "./delivery-challan-actions";

function formatDate(value?: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatAmount(value?: number | null) {
  if (value == null) return "₹ 0.00";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(value);
}

const STATUS_VARIANT: Record<
  string,
  "default" | "secondary" | "destructive" | "outline" | "success" | "warning"
> = {
  DRAFT: "secondary",
  ISSUED: "default",
  IN_TRANSIT: "warning",
  RECEIVED: "success",
};

export const DeliveryChallanColumns: ColumnDef<DeliveryChallan>[] = [
  {
    accessorKey: "challanNumber",
    header: "Challan #",
    cell: ({ row }) => (
      <span className="font-medium text-slate-900">
        {row.original.challanNumber || "-"}
      </span>
    ),
  },
  {
    accessorKey: "challanDate",
    header: "Date",
    cell: ({ row }) => formatDate(row.original.challanDate),
  },
  {
    accessorKey: "challanType",
    header: "Type",
    cell: ({ row }) => (
      <span className="text-slate-700">
        {(row.original.challanType || "-").replace(/_/g, " ")}
      </span>
    ),
  },
  {
    id: "fromTo",
    header: "From → To",
    cell: ({ row }) => (
      <div className="max-w-[220px] truncate text-sm text-slate-700">
        <span className="font-medium">{row.original.fromLocationName}</span>
        <span className="mx-1 text-slate-400">→</span>
        <span>{row.original.toLocationName}</span>
      </div>
    ),
  },
  {
    accessorKey: "consigneeName",
    header: "Consignee",
    cell: ({ row }) =>
      row.original.consigneeName ||
      row.original.consigneeCompanyName ||
      "-",
  },
  {
    accessorKey: "totalQuantity",
    header: "Qty",
    cell: ({ row }) => (
      <span className="tabular-nums">{row.original.totalQuantity ?? 0}</span>
    ),
  },
  {
    accessorKey: "grandTotal",
    header: "Amount",
    cell: ({ row }) => (
      <span className="tabular-nums font-medium">
        {formatAmount(row.original.grandTotal)}
      </span>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = String(row.original.status || "DRAFT").toUpperCase();
      return (
        <Badge variant={STATUS_VARIANT[status] || "outline"}>
          {status.replace(/_/g, " ")}
        </Badge>
      );
    },
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <DeliveryChallanActions id={row.original.id} />,
  },
];
