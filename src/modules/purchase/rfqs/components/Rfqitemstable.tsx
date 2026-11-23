"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@/components/data-table/DataTable";
import { formatDate, type RFQItem } from "@/modules/purchase/rfqs/components/rfq.utils";

export default function RFQItemsTable({ items }: { items: RFQItem[] }) {
  const columns = useMemo<ColumnDef<RFQItem>[]>(
    () => [
      { accessorKey: "itemCode", header: "Item code" },
      { accessorKey: "itemName", header: "Item name" },
      { accessorKey: "requestedQty", header: "Requested quantity" },
      {
        accessorKey: "requiredDate",
        header: "Required date",
        cell: ({ row }) =>
          row.original.requiredDate ? formatDate(row.original.requiredDate) : "—",
      },
      {
        accessorKey: "remarks",
        header: "Remarks",
        cell: ({ row }) => row.original.remarks || "—",
      },
    ],
    []
  );

  return (
    <section className="rounded-lg border bg-white p-5">
      <h2 className="text-lg font-semibold">Requested items</h2>

      <div className="mt-4">
        <DataTable
          columns={columns}
          data={items}
          page={1}
          pageSize={Math.max(items.length, 1)}
          emptyMessage="No items found."
        />
      </div>
    </section>
  );
}