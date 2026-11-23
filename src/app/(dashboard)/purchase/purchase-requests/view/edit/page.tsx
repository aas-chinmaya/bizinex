"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table/DataTable";
import PurchaseRequestForm from "@/modules/purchase/purchase-requests/components/PurchaseRequestForm";
import PurchaseRequestStatusBadge from "@/modules/purchase/purchase-requests/components/PurchaseRequestStatusBadge";
import { useGetPurchaseRequestByIdQuery } from "@/modules/purchase/purchase-requests/services/purchaseRequestApi";
import type { PurchaseRequest } from "@/modules/purchase/purchase-requests/types/purchaseRequest.types";

type RequestItem = PurchaseRequest["items"][number];

const formatDate = (value?: string | null) => {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN");
};

const itemColumns: ColumnDef<RequestItem>[] = [
  {
    id: "product",
    header: "Product",
    cell: ({ row }) => {
      const product = row.original.product;

      return (
        <div>
          {product?.itemName || product?.itemCode || "—"}
          {product?.itemCode && (
            <p className="text-xs text-muted">{product.itemCode}</p>
          )}
        </div>
      );
    },
  },
  {
    id: "requiredQty",
    header: "Quantity",
    cell: ({ row }) => row.original.requiredQty,
  },
  {
    id: "requiredDate",
    header: "Required date",
    cell: ({ row }) => formatDate(row.original.requiredDate),
  },
  {
    id: "remarks",
    header: "Remarks",
    cell: ({ row }) => row.original.remarks || "—",
  },
];

export default function EditPurchaseRequestPage() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") ?? "";

  const { data, isLoading, isError, refetch } =
    useGetPurchaseRequestByIdQuery(id, { skip: !id });

  const request = data?.data;

  if (isLoading) {
    return <div className="p-6">Loading purchase request...</div>;
  }

  if (isError || !request) {
    return (
      <div className="space-y-4 p-6">
        <p className="text-red-600">Unable to load this purchase request.</p>

        <div className="flex items-center gap-3">
          <Button type="button" variant="outline" onClick={() => refetch()}>
            Retry
          </Button>

          <Link
            href="/purchase/purchase-requests"
            className="inline-flex items-center gap-1.5 text-muted hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const canEdit = request.status === "DRAFT";
  const items = request.items || [];

  return (
    <div className="space-y-6 p-6">
      <Link
        href="/purchase/purchase-requests"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:primary"
      >
        <ArrowLeft className="h-6 w-6" />
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">
            {canEdit ? "Edit Purchase Request" : "Purchase Request Details"}
          </h1>

          <p className="mt-1 text-sm text-muted">{request.prNo}</p>
        </div>

        <PurchaseRequestStatusBadge status={request.status} />
      </div>

      {canEdit ? (
        <PurchaseRequestForm
          key={request.id}
          initialData={request}
          requestId={request.id}
        />
      ) : (
        <div className="rounded-lg border bg-white p-5">
          <p className="text-sm text-muted">
            This request cannot be edited in its current status.
          </p>

          <p className="mt-3">
            <strong>Priority:</strong> {request.priority}
          </p>

          <p className="mt-3">
            <strong>Remarks:</strong> {request.remarks || "—"}
          </p>

          <h2 className="mt-6 font-semibold">Requested items</h2>

          <div className="mt-3">
            <DataTable
              columns={itemColumns}
              data={items}
              emptyMessage="No items on this request."
              pageSize={Math.max(items.length, 1)}
              className="rounded-md shadow-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}