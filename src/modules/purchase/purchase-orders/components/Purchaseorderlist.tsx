"use client";

import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { useGetPurchaseOrdersQuery } from "@/modules/purchase/purchase-orders/services/Purchaseorderapi";
import POFilters from "@/modules/purchase/purchase-orders/components/POFilters";
import POStats from "@/modules/purchase/purchase-orders/components/POStats";
import PODataTable from "@/modules/purchase/purchase-orders/components/PODataTable";
import Pagination from "@/modules/purchase/purchase-orders/components/Pagination";
import {
  selectPOFilters,
  setPOPage,
  setPOSearch,
  setPOStatusFilter,
} from "@/modules/purchase/purchase-orders/store/purchaseOrderSlice";

export default function PurchaseOrderList() {
  const dispatch = useDispatch();
  const { search, status, page, limit } = useSelector(selectPOFilters);

  const { data, isLoading, isFetching, isError, refetch } = useGetPurchaseOrdersQuery({
    search: search || undefined,
    status: status || undefined,
    page,
    limit,
  });

  const totalQ = useGetPurchaseOrdersQuery({ page: 1, limit: 1 });
  const draftQ = useGetPurchaseOrdersQuery({ status: "DRAFT", page: 1, limit: 1 });
  const pendingQ = useGetPurchaseOrdersQuery({ status: "PENDING_APPROVAL", page: 1, limit: 1 });
  const approvedQ = useGetPurchaseOrdersQuery({ status: "APPROVED", page: 1, limit: 1 });

  const statsLoading = totalQ.isLoading || draftQ.isLoading || pendingQ.isLoading || approvedQ.isLoading;

  const rows = data?.data ?? [];
  const pg = data?.pagination;

  return (
    <div className="space-y-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-slate-900">Purchase orders</h1>
        <Link
          href="/purchase/purchase-orders/create"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">
          New purchase order
        </Link>
      </div>

      <POStats
        loading={statsLoading}
        total={totalQ.data?.pagination.total ?? 0}
        draft={draftQ.data?.pagination.total ?? 0}
        pendingApproval={pendingQ.data?.pagination.total ?? 0}
        approved={approvedQ.data?.pagination.total ?? 0}
      />

      <POFilters
        search={search}
        onSearchChange={(value) => dispatch(setPOSearch(value))}
        status={status}
        onStatusChange={(value) => dispatch(setPOStatusFilter(value))}
      />

      {isLoading ? (
        <p className="py-10 text-center text-sm text-slate-500">Loading purchase orders…</p>
      ) : isError ? (
        <p className="py-10 text-center text-sm text-red-600">
          Couldn’t load purchase orders.{" "}
          <button onClick={() => refetch()} className="underline">Try again</button>
        </p>
      ) : (
        <PODataTable data={rows} page={page} pageSize={limit} />
      )}

      {pg && pg.totalPages > 1 && (
        <Pagination
          page={pg.page}
          totalPages={pg.totalPages}
          total={pg.total}
          disabled={isFetching}
          onPageChange={(p) => dispatch(setPOPage(p))}
        />
      )}
    </div>
  );
}