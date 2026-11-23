"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  useCancelRFQMutation,
  useGetRFQListQuery,
} from "@/modules/purchase/rfqs/services/rfqApi";
import type { RFQStatus } from "@/modules/purchase/rfqs/types/rfq.types";
import Pagination from "@/modules/purchase/rfqs/components/Pagination";
import { Button } from "@/components/ui/button";
import RFQFilters from "@/modules/purchase/rfqs/components/RFQFilter";
import RFQStats from "@/modules/purchase/rfqs/components/RFQStats";
import RFQDataTable from "@/modules/purchase/rfqs/components/RFQDataTable";
import { Plus } from "lucide-react";

const PAGE_SIZE = 10;

export default function RFQListPage() {
  const [status, setStatus] = useState<RFQStatus | "">("");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [cancelError, setCancelError] = useState("");

  // Debounce the search input.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  const {
    data: response,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetRFQListQuery({
    page,
    limit: PAGE_SIZE,
    ...(status ? { status } : {}),
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  });

  // Statistics queries.
  const totalQuery = useGetRFQListQuery({ page: 1, limit: 1 });

  const readyQuery = useGetRFQListQuery({
    page: 1,
    limit: 1,
    status: "READY_TO_SEND",
  });

  const sentQuery = useGetRFQListQuery({
    page: 1,
    limit: 1,
    status: "SENT",
  });

  const [cancelRFQ, { isLoading: isCancelling }] = useCancelRFQMutation();

  const rfqs = response?.data ?? [];
  const pagination = response?.pagination;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);

  // Search RFQ number and vendor information in the loaded records.
  const filteredRFQs = useMemo(() => {
    const query = debouncedSearch.toLowerCase();

    if (!query) return rfqs;

    return rfqs.filter((rfq) => {
      const rfqNumber = rfq.rfqNumber?.toLowerCase() ?? "";

      // Search vendor details included in the API response.
      const vendorDetails = JSON.stringify(rfq.vendors ?? []).toLowerCase();

      return rfqNumber.includes(query) || vendorDetails.includes(query);
    });
  }, [rfqs, debouncedSearch]);

  const isFiltering = Boolean(debouncedSearch || status);

  // Confirmation now happens in the RFQRowActions modal,
  // so there is no window.confirm / window.alert here.
  const handleCancel = async (id: string) => {
    setCancelError("");

    try {
      await cancelRFQ(id).unwrap();

      await Promise.all([
        refetch(),
        totalQuery.refetch(),
        readyQuery.refetch(),
        sentQuery.refetch(),
      ]);
    } catch (err) {
      const apiError = err as {
        data?: { message?: string };
        error?: string;
      };

      setCancelError(
        apiError.data?.message ?? apiError.error ?? "Unable to cancel RFQ."
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold">Request for Quotation</h1>
          <p className="mt-1 text-sm text-muted">
            Manage RFQs and track vendor invitations.
          </p>
        </div>

        <Link
          href="/purchase/rfqs/create"
          className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-surface hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Create RFQ
        </Link>
      </div>

      {/* Cancel error */}
      {cancelError && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {cancelError}
        </div>
      )}

      {/* Statistics */}
      <RFQStats
        total={totalQuery.data?.pagination?.total ?? 0}
        readyToSend={readyQuery.data?.pagination?.total ?? 0}
        sent={sentQuery.data?.pagination?.total ?? 0}
        loading={
          totalQuery.isLoading || readyQuery.isLoading || sentQuery.isLoading
        }
      />

      {/* Search and filters */}
      <RFQFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
      />

      {/* Loading */}
      {isLoading ? (
        <div className="rounded-lg border bg-white p-10 text-center text-gray-500">
          Loading RFQs...
        </div>
      ) : isError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <p>Unable to load RFQs.</p>
          <p className="mt-1">
            {(error as { data?: { message?: string }; error?: string })?.data
              ?.message ??
              (error as { error?: string })?.error ??
              "Check the API route and server logs."}
          </p>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="mt-3 border-red-300 bg-transparent text-red-700 hover:border-red-400 hover:bg-red-100 hover:text-red-700"
          >
            Try again
          </Button>
        </div>
      ) : filteredRFQs.length === 0 ? (
        /* Empty state */
        <div className="rounded-lg border bg-white p-12 text-center">
          <h2 className="font-medium">No RFQs found</h2>

          <p className="mt-2 text-sm text-gray-500">
            {isFiltering
              ? "No RFQs match your search or selected filter."
              : "Create an RFQ from an approved Purchase Request to get started."}
          </p>

          {!isFiltering && (
            <Link
              href="/purchase/rfqs/create"
              className="mt-4 inline-block rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
            >
              Create your first RFQ
            </Link>
          )}
        </div>
      ) : (
        <>
          <RFQDataTable
            data={filteredRFQs}
            page={pagination?.page ?? page}
            pageSize={PAGE_SIZE}
            isBusy={isCancelling}
            onCancel={handleCancel}
          />

          {/* Pagination */}
          <Pagination
            page={pagination?.page ?? page}
            totalPages={totalPages}
            total={pagination?.total}
            disabled={isFetching}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}