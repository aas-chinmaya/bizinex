"use client";

import {
  DataTable,
  Pagination,
  Search,
  TableToolbar,
} from "@/components/data-table";

import DeliveryChallanFilters from "./delivery-challan-filters";
import { DeliveryChallanColumns } from "./delivery-challan-columns";
import type { DeliveryChallan } from "../../types/delivery-challan.types";

interface DeliveryChallanTableProps {
  deliveryChallans: DeliveryChallan[];
  loading?: boolean;
  page?: number;
  totalPages?: number;
  search: string;
  status: string;
  period: string;
  challanType?: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onPeriodChange: (value: string) => void;
  onChallanTypeChange?: (value: string) => void;
  onPageChange: (page: number) => void;
}

export default function DeliveryChallanTable({
  deliveryChallans,
  loading = false,
  page = 1,
  totalPages = 1,
  search,
  status,
  period,
  challanType = "",
  onSearchChange,
  onStatusChange,
  onPeriodChange,
  onChallanTypeChange,
  onPageChange,
}: DeliveryChallanTableProps) {
  return (
    <div className="space-y-4">
      <TableToolbar>
        <Search
          placeholder="Search delivery challan..."
          value={search}
          onChange={onSearchChange}
        />
        <DeliveryChallanFilters
          value={status}
          onChange={onStatusChange}
          period={period}
          onPeriodChange={onPeriodChange}
          challanType={challanType}
          onChallanTypeChange={onChallanTypeChange}
        />
      </TableToolbar>

      <DataTable
        columns={DeliveryChallanColumns}
        data={deliveryChallans}
        loading={loading}
        emptyMessage="No delivery challans found."
      />

      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </div>
  );
}
