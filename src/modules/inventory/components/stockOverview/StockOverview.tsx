"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertTriangle,
  Boxes,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Download,
  Eye,
  Package,
} from "lucide-react";
import { Button, Card } from "@/components/ui";
import { notify } from "@/lib/toast";
import StockOverviewFilters from "@/modules/inventory/components/stockOverview/StockOverviewFilters";
import { useStockOverview } from "@/modules/inventory/hooks/useStockOverview";
import type {
  StockOverviewFilterValues,
  StockOverviewStatus,
} from "@/modules/inventory/types/stock-overview.types";
import { getStockOverviewStatus } from "@/modules/inventory/utils/stock-overview";

const PAGE_SIZE = 10;

function StockStatusBadge({ status }: { status: StockOverviewStatus }) {
  const styles: Record<StockOverviewStatus, string> = {
    "in-stock": "bg-emerald-50 text-emerald-700",
    "low-stock": "bg-orange-50 text-orange-700",
    "out-of-stock": "bg-red-50 text-red-700",
    unknown: "bg-slate-100 text-slate-600",
  };
  const labels: Record<StockOverviewStatus, string> = {
    "in-stock": "In Stock",
    "low-stock": "Low Stock",
    "out-of-stock": "Out of Stock",
    unknown: "Unknown",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

function SummaryCard({
  label,
  value,
  description,
  icon: Icon,
  iconStyle,
}: {
  label: string;
  value: string;
  description: string;
  icon: typeof Boxes;
  iconStyle: string;
}) {
  return (
    <Card className="flex min-h-28 items-start gap-4 p-4 shadow-sm sm:p-5">
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${iconStyle}`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="mt-0.5 text-2xl font-bold leading-tight text-slate-900">
          {value}
        </p>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>
    </Card>
  );
}

export default function StockOverview() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<StockOverviewFilterValues>({
    category: "all",
    brand: "all",
    status: "all",
  });
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const {
    products,
    total: totalProducts,
    loading,
    error,
  } = useStockOverview({
    page,
    limit: PAGE_SIZE,
    search,
    filters,
  });
  const loadError = Boolean(error);

  useEffect(() => {
    if (error) notify.error(error);
  }, [error]);

  const categories = useMemo(
    () =>
      Array.from(
        new Map(
          products
            .filter((product) => product.category)
            .map((product) => [
              product.categoryId || product.category,
              product.category,
            ]),
        ),
      ).sort((first, second) => first[1].localeCompare(second[1])),
    [products],
  );
  const brands = useMemo(
    () =>
      Array.from(
        new Map(
          products
            .filter((product) => product.brand)
            .map((product) => [
              product.brandId || product.brand,
              product.brand,
            ]),
        ),
      ).sort((first, second) => first[1].localeCompare(second[1])),
    [products],
  );
  const statuses = useMemo(
    () =>
      Array.from(new Set(products.map(getStockOverviewStatus)))
        .sort((first, second) => first.localeCompare(second))
        .map((status) => ({
          value: status,
          label: status
            .split("-")
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
            .join(" "),
        })),
    [products],
  );

  const summary = useMemo(() => {
    let quantityTotal = 0;
    let lowStock = 0;
    let outOfStock = 0;
    let hasQuantity = false;

    for (const product of products) {
      if (product.currentStock !== null) {
        hasQuantity = true;
        quantityTotal += product.currentStock;
      }
      const status = getStockOverviewStatus(product);
      if (status === "low-stock") lowStock += 1;
      if (status === "out-of-stock") outOfStock += 1;
    }

    return { quantityTotal, lowStock, outOfStock, hasQuantity };
  }, [products]);

  const totalPages = Math.max(1, Math.ceil(totalProducts / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageProducts = products;
  const firstProduct =
    pageProducts.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const lastProduct =
    pageProducts.length === 0
      ? 0
      : Math.min(firstProduct + pageProducts.length - 1, totalProducts);
  const allPageSelected =
    pageProducts.length > 0 &&
    pageProducts.every((product) => selectedIds.includes(product.id));

  function applyFilters(nextFilters: StockOverviewFilterValues) {
    setFilters(nextFilters);
    setPage(1);
  }

  function applySearch(value: string) {
    const nextSearch = value.trim();
    if (nextSearch === search) return;

    setSearch(nextSearch);
    setPage(1);
  }

  function clearFilters() {
    setFilters({ category: "all", brand: "all", status: "all" });
    setSearchInput("");
    setSearch("");
    setPage(1);
  }

  function changePage(nextPage: number) {
    setPage(nextPage);
  }

  function exportProducts() {
  if (pageProducts.length === 0) {
    notify.error("There are no stock rows on this page to export.");
    return;
  }

  const headers = [
    "Sl. No.",
    "Product Image",
    "Product Name",
    "Product Code",
    "Barcode",
    "Category",
    "Brand",
    "Unit",
    "Current Stock",
    "Minimum Stock",
    "Status",
  ];

  const rows = pageProducts.map((product, index) => [
    index + 1,
    product.imageUrl ?? product.image ?? "",
    product.name ?? "",
    product.code ?? "",
    product.barcode ?? "",
    product.category ?? "",
    product.brand ?? "",
    product.unit ?? "",
    product.currentStock ?? "",
    product.minimumStock ?? "",
    getStockOverviewStatus(product).replaceAll("-", " "),
  ]);

  const csv = [headers, ...rows]
    .map((row) =>
      row
        .map((value) => `"${String(value).replaceAll('"', '""')}"`)
        .join(","),
    )
    .join("\r\n");

  // Add UTF-8 BOM for Excel compatibility.
  const blob = new Blob(["\uFEFF", csv], {
    type: "text/csv;charset=utf-8;",
  });

  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = blobUrl;
  link.download = "stock-overview.csv";
  link.click();

  URL.revokeObjectURL(blobUrl);
}

  function togglePageSelection() {
    if (allPageSelected) {
      const visibleIds = new Set(pageProducts.map((product) => product.id));
      setSelectedIds((selected) =>
        selected.filter((id) => !visibleIds.has(id)),
      );
    } else {
      setSelectedIds((selected) =>
        Array.from(
          new Set([...selected, ...pageProducts.map((product) => product.id)]),
        ),
      );
    }
  }

  function toggleProductSelection(id: string) {
    setSelectedIds((selected) =>
      selected.includes(id)
        ? selected.filter((selectedId) => selectedId !== id)
        : [...selected, id],
    );
  }

  return (
    <div className="space-y-5 pb-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
     
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Stock Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View and manage your product stock levels across inventory.
          </p>
        </div>
      </div>

      <section
        aria-label="Stock summary"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <SummaryCard
          label="Total Products"
          value={loading ? "—" : totalProducts.toLocaleString()}
          description="Products matching the current search and filters"
          icon={Package}
          iconStyle="bg-blue-100 text-blue-600"
        />
        <SummaryCard
          label="Total Stock Quantity"
          value={
            loading || !summary.hasQuantity
              ? "—"
              : summary.quantityTotal.toLocaleString()
          }
          description="On this page"
          icon={Boxes}
          iconStyle="bg-emerald-100 text-emerald-600"
        />
        <SummaryCard
          label="Low Stock Items"
          value={loading ? "—" : summary.lowStock.toLocaleString()}
          description="On this page, at or below minimum stock"
          icon={AlertTriangle}
          iconStyle="bg-orange-100 text-orange-600"
        />
        <SummaryCard
          label="Out of Stock"
          value={loading ? "—" : summary.outOfStock.toLocaleString()}
          description="On this page"
          icon={CircleAlert}
          iconStyle="bg-red-100 text-red-600"
        />
      </section>

      <Card className="p-4 shadow-sm">
        <StockOverviewFilters
          categories={categories.map(([, label]) => ({
            label,
            value: label,
          }))}
          brands={brands.map(([, brand]) => ({
            label: brand,
            value: brand,
          }))}
          statuses={statuses}
          search={searchInput}
          onSearchChange={setSearchInput}
          onSearchDebounced={applySearch}
          disabled={loading}
          onApply={applyFilters}
          onClear={clearFilters}
        />
      </Card>

      <Card className="overflow-hidden shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
          <h2 className="font-semibold text-slate-900">
            Products{" "}
            <span className="ml-1 text-sm font-medium text-slate-500">
              ({totalProducts.toLocaleString()})
            </span>
          </h2>
          <div className="flex items-center gap-2">
            {selectedIds.length > 0 && (
              <span className="text-xs text-slate-500">
                {selectedIds.length} selected
              </span>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={exportProducts}
              disabled={loading || loadError}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Export page
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs font-semibold text-slate-500">
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allPageSelected}
                    onChange={togglePageSelection}
                    aria-label="Select all products on this page"
                    className="h-4 w-4 rounded border-slate-300 accent-primary"
                  />
                </th>
                <th className="px-3 py-3">Product</th>
                <th className="px-3 py-3">Code</th>
                <th className="px-3 py-3">Category</th>
                <th className="px-3 py-3">Brand</th>
                <th className="px-3 py-3">Unit</th>
                <th className="px-3 py-3">Current Stock</th>
                <th className="px-3 py-3">Min. Stock</th>
                <th className="px-3 py-3">Status</th>
                <th className="w-12 px-3 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-14 text-center text-sm text-slate-500"
                  >
                    Loading stock overview...
                  </td>
                </tr>
              ) : loadError ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-14 text-center text-sm text-red-600"
                  >
                    Stock products could not be loaded. Refresh the page to try
                    again.
                  </td>
                </tr>
              ) : pageProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-14 text-center text-sm text-slate-500"
                  >
                    {totalProducts === 0
                      ? "No inventory products found."
                      : "No products match the selected filters."}
                  </td>
                </tr>
              ) : (
                pageProducts.map((product) => {
                  const status = getStockOverviewStatus(product);

                  return (
                    <tr
                      key={product.id}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="px-4 py-2.5">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(product.id)}
                          onChange={() => toggleProductSelection(product.id)}
                          aria-label={`Select ${product.name}`}
                          className="h-4 w-4 rounded border-slate-300 accent-primary"
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex min-w-48 items-center gap-2.5">
                          <span className="relative flex h-9 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-slate-50 text-slate-400">
                            <Package className="h-5 w-5" aria-hidden="true" />
                            {product.imageUrl && (
                              <Image
                                src={product.imageUrl}
                                alt=""
                                fill
                                sizes="40px"
                                unoptimized
                                className="bg-white object-contain p-0.5"
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                }}
                              />
                            )}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium text-slate-800">
                              {product.name}
                            </span>
                            <span className="block truncate text-xs text-slate-400">
                              {product.barcode || " "}
                            </span>
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-xs text-slate-600">
                        {product.code || "—"}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-slate-600">
                        {product.category || "—"}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-slate-600">
                        {product.brand || "—"}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-slate-600">
                        {product.unit || "—"}
                      </td>
                      <td className="px-3 py-2.5 text-xs font-semibold tabular-nums text-slate-800">
                        {product.currentStock?.toLocaleString() ?? "—"}
                      </td>
                      <td className="px-3 py-2.5 text-xs tabular-nums text-slate-600">
                        {product.minimumStock?.toLocaleString() ?? "—"}
                      </td>
                      <td className="px-3 py-2.5">
                        <StockStatusBadge status={status} />
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        {product.inventoryId ? (
                          <Link
                            href={`/inventory/stock-overview/${encodeURIComponent(product.inventoryId)}`}
                            title={`View ${product.name}`}
                            aria-label={`View details for ${product.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition hover:bg-blue-50 hover:text-primary"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        ) : (
                          <span
                            title="No inventory record is available"
                            className="inline-flex h-8 w-8 items-center justify-center text-slate-300"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
          <p className="text-xs text-slate-500">
            Showing {firstProduct}–{lastProduct} of{" "}
            {totalProducts.toLocaleString()} products
          </p>
          <nav aria-label="Stock products pages" className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8"
              aria-label="Previous page"
              disabled={currentPage <= 1 || loading}
              onClick={() =>
                changePage(Math.max(1, currentPage - 1))
              }
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, index) => {
              const pageNumber =
                totalPages <= 5
                  ? index + 1
                  : Math.min(
                      Math.max(1, currentPage - 2) + index,
                      totalPages - 4 + index,
                    );
              return (
                <Button
                  key={pageNumber}
                  type="button"
                  variant={pageNumber === currentPage ? "primary" : "outline"}
                  size="sm"
                  className="h-8 min-w-8 px-2"
                  aria-current={pageNumber === currentPage ? "page" : undefined}
                  onClick={() => changePage(pageNumber)}
                  disabled={loading}
                >
                  {pageNumber}
                </Button>
              );
            })}
            {totalPages > 5 && currentPage < totalPages - 2 && (
              <span className="px-1 text-xs text-slate-400">…</span>
            )}
            {totalPages > 5 && currentPage < totalPages - 2 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 min-w-8 px-2"
                onClick={() => changePage(totalPages)}
                disabled={loading}
              >
                {totalPages}
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8"
              aria-label="Next page"
              disabled={currentPage >= totalPages || loading}
              onClick={() => changePage(Math.min(totalPages, currentPage + 1))}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </nav>
        </div>
      </Card>
    </div>
  );
}
