"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { PageHeader } from "@/modules/sales/shared/components/ui/page-header";
import { useListDeliveryChallansQuery } from "../../api/delivery-challan.api";
import type { DeliveryChallanStatus, DeliveryChallanType } from "../../types/delivery-challan.types";
import DeliveryChallanTable from "./delivery-challan-table";

function dateRange(period: string): { fromDate?: string; toDate?: string } {
  if (period === "all") return {};
  const now = new Date();
  const to = now.toISOString().slice(0, 10);
  const from = new Date(now);
  if (period === "today") {
    return { fromDate: to, toDate: to };
  }
  if (period === "week") {
    from.setDate(from.getDate() - 7);
  } else if (period === "month") {
    from.setMonth(from.getMonth() - 1);
  } else if (period === "year") {
    from.setFullYear(from.getFullYear() - 1);
  }
  return { fromDate: from.toISOString().slice(0, 10), toDate: to };
}

export default function DeliveryChallanListPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [challanType, setChallanType] = useState("");
  const [period, setPeriod] = useState("all");

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  const { data, isLoading, isFetching } = useListDeliveryChallansQuery({
    page,
    limit: 10,
    search: search || undefined,
    status: status
      ? (status as DeliveryChallanStatus)
      : undefined,
    challanType: challanType
      ? (challanType as DeliveryChallanType)
      : undefined,
    ...dateRange(period),
  });

  return (
    <div className="flex w-full min-w-0 flex-col space-y-6">
      <PageHeader
        title="Delivery challans"
        description="Create and track outward deliveries, transfers and job-work challans"
        actionLabel="Create Delivery Challan"
        onAction={() => router.push("/sales/delivery-challans/create")}
      />

      <DeliveryChallanTable
        deliveryChallans={data?.data ?? []}
        loading={isLoading || isFetching}
        page={page}
        totalPages={data?.totalPages ?? data?.pagination?.totalPages ?? 1}
        search={searchInput}
        status={status}
        period={period}
        challanType={challanType}
        onSearchChange={setSearchInput}
        onStatusChange={(v) => {
          setStatus(v);
          setPage(1);
        }}
        onPeriodChange={(v) => {
          setPeriod(v);
          setPage(1);
        }}
        onChallanTypeChange={(v) => {
          setChallanType(v);
          setPage(1);
        }}
        onPageChange={setPage}
      />
    </div>
  );
}
