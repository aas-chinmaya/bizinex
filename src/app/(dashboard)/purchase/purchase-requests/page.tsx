"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";

import {useGetPurchaseRequestsQuery, useUpdatePurchaseRequestStatusMutation,} from "@/modules/purchase/purchase-requests/services/purchaseRequestApi";
import { Button } from "@/components/ui/button";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DataTable } from "@/components/data-table/DataTable";
import PurchaseRequestStats from "@/modules/purchase/purchase-requests/components/PurchaseRequestStats";
import PurchaseRequestFilters from "@/modules/purchase/purchase-requests/components/PurchaseRequestFilters";
import Pagination from "@/modules/purchase/purchase-requests/components/Pagination";
import CancelPurchaseRequestModal from "@/modules/purchase/purchase-requests/components/CancelPurchaseRequestModal";
import { getPurchaseRequestColumns } from "@/modules/purchase/purchase-requests/components/PurchaseRequestColumns";
import type {PurchaseRequest, PurchaseRequestStatus,} from "@/modules/purchase/purchase-requests/types/purchaseRequest.types";

const PAGE_SIZE = 5;

export default function PurchaseRequestsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PurchaseRequestStatus | "">("");
  const [actionError, setActionError] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<PurchaseRequest | null>(null);

  const { data, isLoading, isError, refetch } = useGetPurchaseRequestsQuery({
    page,
    limit: PAGE_SIZE,
    ...(statusFilter ? { status: statusFilter } : {}),
  });

  const [updateStatus] = useUpdatePurchaseRequestStatusMutation();

  const pagination = data?.pagination;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);

  useEffect(() => {
    if (!isLoading && page > totalPages) setPage(totalPages);
  }, [page, totalPages, isLoading]);

  const requests = useMemo(() => {
    const all = data?.data || [];
    return statusFilter === "CANCELLED"
      ? all
      : all.filter((request) => request.status !== "CANCELLED");
  }, [data, statusFilter]);

  const filteredRequests = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return requests;

    return requests.filter(
      (request) =>
        (request.prNo || "").toLowerCase().includes(term) ||
        (request.remarks || "").toLowerCase().includes(term) ||
        (request.items || []).some((item) =>
          `${item.product?.itemName || ""} ${item.product?.itemCode || ""}`
            .toLowerCase()
            .includes(term)
        )
    );
  }, [requests, search]);

  const pendingCount = requests.filter(
    (request) => request.status === "PENDING_APPROVAL"
  ).length;

  const changeStatus = async (
    id: string,
    status: PurchaseRequestStatus,
    fallbackError: string
  ) => {
    setActionError("");
    setActionLoadingId(id);

    try {
      await updateStatus({ id, status }).unwrap();
    } catch (error: any) {
      setActionError(error?.data?.message || fallbackError);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleSubmit = (id: string) =>
    changeStatus(id, "PENDING_APPROVAL", "Unable to submit the purchase request.");

  const handleCancel = (request: PurchaseRequest) => {
    setActionError("");
    setCancelTarget(request);
  };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    await changeStatus(
      cancelTarget.id,
      "CANCELLED",
      "Unable to cancel the purchase request."
    );
    setCancelTarget(null);
  };

  const isCancelling = !!cancelTarget && actionLoadingId === cancelTarget.id;

  const columns = useMemo(
    () =>
      getPurchaseRequestColumns({
        actionLoadingId,
        onSubmit: handleSubmit,
        onCancel: handleCancel,
      }),
    [actionLoadingId]
  );

  return (
    <TooltipProvider delay={300}>
      <div className="space-y-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Purchase Requests</h1>
            <p className="mt-1 text-sm text-muted">
              Create and track requests for items your business needs.
            </p>
          </div>

          <Link
            href="/purchase/purchase-requests/create"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-surface hover:bg-primary/90">
            <Plus className="h-4 w-4" />
            New Request
          </Link>
        </div>

        <PurchaseRequestStats
          total={requests.length}
          pending={pendingCount}
          loading={isLoading}
        />

        <PurchaseRequestFilters
          search={search}
          onSearchChange={setSearch}
          status={statusFilter}
          onStatusChange={(value) => {
            setStatusFilter(value);
            setPage(1);
          }}
        />

        {actionError && (
          <div role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
            {actionError}
          </div>
        )}

        {isError ? (
          <div className="rounded-lg border bg-white p-10 text-center">
            <p className="text-red-600">Unable to fetch purchase requests.</p>
            <Button
              type="button"
              variant="outline"
              onClick={() => refetch()}
              className="mt-3"
            >
              Retry
            </Button>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={filteredRequests}
            loading={isLoading}
            emptyMessage="No purchase requests found."
            page={pagination?.page ?? page}
            pageSize={PAGE_SIZE}
          />
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          total={pagination?.total}
          disabled={isLoading}
          onPageChange={setPage}
        />

        <CancelPurchaseRequestModal
          request={cancelTarget}
          isCancelling={isCancelling}
          onConfirm={confirmCancel}
          onClose={() => setCancelTarget(null)}
        />
      </div>
    </TooltipProvider>
  );
}