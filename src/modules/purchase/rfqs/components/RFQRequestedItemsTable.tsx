"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@/components/data-table/DataTable";
import type { PurchaseRequest } from "@/modules/purchase/purchase-requests/types/purchaseRequest.types";

type PurchaseRequestItem = NonNullable<PurchaseRequest["items"]>[number];

interface RFQRequestedItemsTableProps {
  items: PurchaseRequestItem[];
}

export default function RFQRequestedItemsTable({
  items,
}: RFQRequestedItemsTableProps) {
  const columns = useMemo<ColumnDef<PurchaseRequestItem>[]>(
    () => [
      {
        id: "product",
        header: "Product",
        cell: ({ row }) => row.original.product?.itemName ?? "—",
      },
      {
        accessorKey: "requiredQty",
        header: "Quantity",
      },
      {
        accessorKey: "requiredDate",
        header: "Required date",
        cell: ({ row }) =>
          row.original.requiredDate
            ? new Date(row.original.requiredDate).toLocaleDateString("en-IN")
            : "—",
      },
    ],
    []
  );

  return (
    <DataTable
      columns={columns}
      data={items}
      page={1}
      pageSize={Math.max(items.length, 1)}
      emptyMessage="This Purchase Request has no items."
    />
  );
}