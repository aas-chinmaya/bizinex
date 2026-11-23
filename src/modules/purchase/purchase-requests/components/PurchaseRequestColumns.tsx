import type { ColumnDef } from "@tanstack/react-table";

import PurchaseRequestStatusBadge from "./PurchaseRequestStatusBadge";
import PurchaseRequestRowActions from "./PurchaseRequestRowActions";
import { formatDate, getProductLabel } from "../utils/purchaseRequest.utils";
import type { PurchaseRequest } from "../types/purchaseRequest.types";

interface Options {
  actionLoadingId: string | null;
  onSubmit: (id: string) => void;
  onCancel: (request: PurchaseRequest) => void;
}

export const getPurchaseRequestColumns = ({
  actionLoadingId,
  onSubmit,
  onCancel,
}: Options): ColumnDef<PurchaseRequest>[] => [
  {
    id: "prNo",
    header: "Request number",
    cell: ({ row }) => (
      <span className="whitespace-nowrap font-medium">{row.original.prNo}</span>
    ),
  },
  {
    id: "items",
    header: "Items",
    cell: ({ row }) => {
      const items = row.original.items || [];
      const firstItem = items[0];

      return (
        <div>
          <span>
            {items.length} item{items.length !== 1 ? "s" : ""}
          </span>

          {firstItem && (
            <p className="mt-1 max-w-48 truncate text-xs text-muted">
              {getProductLabel(firstItem)}
              {items.length > 1 ? ` +${items.length - 1} more` : ""}
            </p>
          )}
        </div>
      );
    },
  },
  {
    id: "requiredDate",
    header: "Required date",
    cell: ({ row }) => (
      <span className="whitespace-nowrap">
        {formatDate(row.original.items?.[0]?.requiredDate)}
      </span>
    ),
  },
  {
    id: "createdAt",
    header: "Created",
    cell: ({ row }) => (
      <span className="whitespace-nowrap">
        {formatDate(row.original.createdAt)}
      </span>
    ),
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => (
      <PurchaseRequestStatusBadge status={row.original.status} />
    ),
  },
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,
    cell: ({ row }) => (
      <PurchaseRequestRowActions
        request={row.original}
        isBusy={actionLoadingId === row.original.id}
        onSubmit={onSubmit}
        onCancel={onCancel}
      />
    ),
  },
];