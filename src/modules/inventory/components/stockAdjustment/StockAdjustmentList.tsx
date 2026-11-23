"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDownToLine, ArrowUpFromLine, Eye, Plus } from "lucide-react";
import {
  DataTable,
  Pagination,
  Search,
  TableToolbar,
} from "@/components/data-table";
import { Button } from "@/components/ui";
import { notify } from "@/lib/toast";
import { stockAdjustmentService } from "@/modules/inventory/services/stock-adjustment.service";
import type {
  InventoryProductOption,
  StockAdjustmentRecord,
} from "@/modules/inventory/types/stock-adjustment.types";

const PAGE_SIZE = 20;

export default function StockAdjustmentList() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [records, setRecords] = useState<StockAdjustmentRecord[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [productsById, setProductsById] = useState<
    Record<string, InventoryProductOption>
  >({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [search]);

  useEffect(() => {
    let active = true;

    stockAdjustmentService
      .getProductsWithInventory()
      .then((products) => {
        if (!active) return;
        setProductsById(
          Object.fromEntries(products.map((product) => [product.id, product])),
        );
      })
      .catch(() => {
        if (active) {
          notify.error("Unable to load product names and codes.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (search.trim() !== debouncedSearch) return;

    let active = true;

    stockAdjustmentService
      .getAdjustmentPage(page, PAGE_SIZE, debouncedSearch)
      .then((result) => {
        if (!active) return;
        setRecords(result.records);
        setTotalRecords(result.total);
      })
      .catch(() => {
        if (!active) return;
        setRecords([]);
        setTotalRecords(0);
        notify.error("Unable to load stock adjustments.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, page, search]);

  const totalPages = Math.max(1, Math.ceil(totalRecords / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Stock Adjustments
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review and record changes to your product stock.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/inventory/stock-adjustment/create"
            className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-3 text-sm font-medium text-white transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Plus size={16} className="mr-2" aria-hidden="true" />
            Stock Adjustment
          </Link>
        </div>
      </header>

      <div className="space-y-4">
        <TableToolbar>
          <Search
            placeholder="Search stock adjustments..."
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
              setLoading(value.trim() !== debouncedSearch);
            }}
          />
        </TableToolbar>

        <DataTable
          columns={[
            {
              id: "product",
              header: "Product Name",
              cell: ({ row }) => (
                <span className="font-medium text-slate-800">
                  {productsById[row.original.productId]?.name ||
                    row.original.productName ||
                    row.original.productId}
                </span>
              ),
            },
            {
              id: "productCode",
              header: "Product Code",
              cell: ({ row }) => (
                <span className="text-slate-600">
                  {productsById[row.original.productId]?.code ||
                    row.original.productCode ||
                    "—"}
                </span>
              ),
            },
            {
              id: "operation",
              header: "Operation",
              cell: ({ row }) => {
                const isIncrease =
                  row.original.transactionType === "STOCK_ADJUSTMENT_IN";
                const TypeIcon = isIncrease ? ArrowDownToLine : ArrowUpFromLine;

                return (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                      isIncrease
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    <TypeIcon size={13} aria-hidden="true" />
                    {isIncrease ? "Increase" : "Decrease"}
                  </span>
                );
              },
            },
            {
              id: "previousQuantity",
              header: "Previous Inventory Quantity",
              cell: ({ row }) => (
                <span className="tabular-nums text-slate-700">
                  {row.original.previousQuantity?.toLocaleString() ?? "—"}
                </span>
              ),
            },
            {
              accessorKey: "quantity",
              header: "Adjustment Quantity",
              cell: ({ row }) => (
                <span className="font-medium tabular-nums text-slate-700">
                  {row.original.transactionType === "STOCK_ADJUSTMENT_IN"
                    ? "+"
                    : "−"}
                  {row.original.quantity.toLocaleString()}
                </span>
              ),
            },
            {
              id: "newQuantity",
              header: "New Inventory Quantity",
              cell: ({ row }) => (
                <span className="tabular-nums text-slate-700">
                  {row.original.newQuantity?.toLocaleString() ?? "—"}
                </span>
              ),
            },
            {
              id: "actions",
              header: "Actions",
              cell: ({ row }) => (
                <div className="flex items-center justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="View stock adjustment"
                    title="View stock adjustment"
                    onClick={() =>
                      router.push(
                        `/inventory/stock-adjustment/${encodeURIComponent(row.original.id)}`,
                      )
                    }
                    disabled={!row.original.id}
                    className="hover:bg-violet-50 hover:text-violet-600"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              ),
              enableSorting: false,
              enableHiding: false,
            },
          ]}
          data={records}
          loading={loading}
          emptyMessage={
            debouncedSearch
              ? "No stock adjustments match your search."
              : "No stock adjustments yet. Create an adjustment to update a product's stock."
          }
          page={page}
          pageSize={PAGE_SIZE}
        />

        <Pagination
          page={page}
          totalPages={totalPages}
          totalRecords={totalRecords}
          pageSize={PAGE_SIZE}
          onPageChange={(nextPage) => {
            setPage(nextPage);
            setLoading(true);
          }}
        />
      </div>
    </div>
  );
}
