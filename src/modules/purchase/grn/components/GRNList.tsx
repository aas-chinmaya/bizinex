"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Plus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/data-table/DataTable";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import Pagination from "./Pagination";
import GRNStats from "./GRNStats";
import { useGetGRNsQuery } from "../services/grnApi";
import { setGRNFilters } from "../store/grnSlice";
import { useGRNDispatch, useGRNSelector } from "../store/grn.hooks";
import type { GRN } from "../types/grn.types";
import { fmtDate, fmtMoney, fmtQty, getApiError, poLabel, vendorLabel } from "../utils/grn.utils";
import GRNFilters from "./GRNFilters";
import GRNStatusBadge from "./GRNStatusBadge";

export default function GRNList() {
  const router = useRouter();
  const dispatch = useGRNDispatch();
  const filters = useGRNSelector((s) => s.grn.filters);
  const { data, isLoading, isFetching, error } = useGetGRNsQuery(filters);

  // stats: one count per status, ignoring the active filters
  const base: typeof filters = {
    ...filters,
    search: "",
    grnStatus: "",
    startDate: "",
    endDate: "",
    page: 1,
    limit: 1,
  };
  const all = useGetGRNsQuery(base);
  const draft = useGetGRNsQuery({ ...base, grnStatus: "DRAFT" });
  const pending = useGetGRNsQuery({ ...base, grnStatus: "PENDING_APPROVAL" });
  const approved = useGetGRNsQuery({ ...base, grnStatus: "APPROVED" });
  const statsLoading = all.isLoading || draft.isLoading || pending.isLoading || approved.isLoading;

  const rows = data?.data ?? [];
  const p = data?.pagination;

  const columns = useMemo<ColumnDef<GRN>[]>(
    () => [
      {
        accessorKey: "grnNumber",
        header: "GRN No.",
        cell: ({ row }) => (
          <Link
            href={`/purchase/grn/view?id=${row.original.id}`}
            onClick={(e) => e.stopPropagation()}
            className="font-medium text-primary hover:underline"
          >
            {row.original.grnNumber}
          </Link>
        ),
      },
      {
        accessorKey: "grnDate",
        header: "Date",
        cell: ({ row }) => fmtDate(row.original.grnDate),
      },
      {
        id: "vendor",
        header: "Vendor",
        cell: ({ row }) => vendorLabel(row.original.vendor) || "—",
      },
      {
        id: "purchaseOrder",
        header: "Purchase Order",
        cell: ({ row }) =>
          row.original.purchaseOrder ? poLabel(row.original.purchaseOrder as any) : "—",
      },
      {
        accessorKey: "supplierInvoiceNo",
        header: "Invoice No.",
        cell: ({ row }) => row.original.supplierInvoiceNo ?? "—",
      },
      {
        accessorKey: "totalQuantity",
        header: () => <div className="text-right">Qty</div>,
        cell: ({ row }) => (
          <div className="text-right">{fmtQty(row.original.totalQuantity)}</div>
        ),
      },
      {
        accessorKey: "grandTotal",
        header: () => <div className="text-right">Total</div>,
        cell: ({ row }) => (
          <div className="text-right font-medium">₹{fmtMoney(row.original.grandTotal)}</div>
        ),
      },
      {
        accessorKey: "grnStatus",
        header: "Status",
        cell: ({ row }) => <GRNStatusBadge status={row.original.grnStatus} />,
      },
      {
        id: "actions",
        header: () => <div className="text-center">Action</div>,
        enableSorting: false,
        size: 80,
        cell: ({ row }) => (
          <div className="flex justify-center">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Link
                    href={`/purchase/grn/view?id=${row.original.id}`}
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`View ${row.original.grnNumber}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-primary transition-colors hover:bg-primary/10 focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                }
              >
                <Eye className="h-4 w-4" />
              </TooltipTrigger>
              <TooltipContent>View</TooltipContent>
            </Tooltip>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <TooltipProvider>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-text">Goods Receipt Notes</h1>
          <Link
            href="/purchase/grn/create"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            New GRN
          </Link>
        </div>

        <GRNStats
          total={all.data?.pagination?.total ?? 0}
          draft={draft.data?.pagination?.total ?? 0}
          pendingApproval={pending.data?.pagination?.total ?? 0}
          approved={approved.data?.pagination?.total ?? 0}
          loading={statsLoading}
        />

        <GRNFilters />

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {getApiError(error)}
          </div>
        )}

        <DataTable
          columns={columns}
          data={rows}
          loading={isLoading}
          emptyMessage="No GRNs found."
          page={p?.page ?? filters.page ?? 1}
          pageSize={filters.limit ?? 10}
          onRowClick={(g) => router.push(`/purchase/grn/view?id=${g.id}`)}
          className={isFetching ? "opacity-60" : ""}
        />

        {p && p.totalPages > 0 && (
          <Pagination
            page={p.page}
            totalPages={p.totalPages}
            total={p.total}
            disabled={isFetching}
            onPageChange={(page) => dispatch(setGRNFilters({ page }))}
          />
        )}
      </div>
    </TooltipProvider>
  );
}