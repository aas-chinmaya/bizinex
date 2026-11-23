"use client";

import { useState } from "react";
import { Filter, RotateCcw } from "lucide-react";
import Search from "@/components/data-table/Search";
import { Button } from "@/components/ui";
import type {
  StockOverviewFilterOption,
  StockOverviewFilterValues,
} from "@/modules/inventory/types/stock-overview.types";

interface StockOverviewFiltersProps {
  categories: StockOverviewFilterOption[];
  brands: StockOverviewFilterOption[];
  statuses: StockOverviewFilterOption[];
  search: string;
  onSearchChange: (value: string) => void;
  onSearchDebounced: (value: string) => void;
  disabled?: boolean;
  onApply: (filters: StockOverviewFilterValues) => void;
  onClear: () => void;
}

const DEFAULT_FILTERS: StockOverviewFilterValues = {
  category: "all",
  brand: "all",
  status: "all",
};

export default function StockOverviewFilters({
  categories,
  brands,
  statuses,
  search,
  onSearchChange,
  onSearchDebounced,
  disabled = false,
  onApply,
  onClear,
}: StockOverviewFiltersProps) {
  const [filters, setFilters] =
    useState<StockOverviewFilterValues>(DEFAULT_FILTERS);

  function updateFilter(key: keyof StockOverviewFilterValues, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function clearFilters() {
    setFilters(DEFAULT_FILTERS);
    onClear();
  }

  return (
    <form
      className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(220px,1.5fr)_repeat(3,minmax(130px,1fr))_auto_auto]"
      onSubmit={(event) => {
        event.preventDefault();
        onApply(filters);
      }}
    >
      <div className="flex flex-col gap-1">
        <span className="text-xs font-medium text-slate-500">Search</span>
        <Search
          value={search}
          onChange={onSearchChange}
          onDebouncedChange={onSearchDebounced}
          debounceMs={350}
          disabled={disabled}
          placeholder="Search product name, code or barcode..."
        />
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-xs font-medium text-slate-500">Category</span>
        <select
          value={filters.category}
          onChange={(event) => updateFilter("category", event.target.value)}
          disabled={disabled}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-primary disabled:cursor-not-allowed disabled:bg-slate-50"
        >
          <option value="all">All Categories</option>
          {filters.category !== "all" &&
            !categories.some((category) => category.value === filters.category) && (
              <option value={filters.category}>{filters.category}</option>
            )}
          {categories.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-xs font-medium text-slate-500">Brand</span>
        <select
          value={filters.brand}
          onChange={(event) => updateFilter("brand", event.target.value)}
          disabled={disabled}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-primary disabled:cursor-not-allowed disabled:bg-slate-50"
        >
          <option value="all">All Brands</option>
          {filters.brand !== "all" &&
            !brands.some((brand) => brand.value === filters.brand) && (
              <option value={filters.brand}>{filters.brand}</option>
            )}
          {brands.map((brand) => (
            <option key={brand.value} value={brand.value}>
              {brand.label}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-xs font-medium text-slate-500">Stock Status</span>
        <select
          value={filters.status}
          onChange={(event) => updateFilter("status", event.target.value)}
          disabled={disabled}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-primary disabled:cursor-not-allowed disabled:bg-slate-50"
        >
          <option value="all">All Status</option>
          {filters.status !== "all" &&
            !statuses.some((status) => status.value === filters.status) && (
              <option value={filters.status}>{filters.status}</option>
            )}
          {statuses.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
      </label>

      <Button
        type="submit"
        className="mt-auto h-10 gap-2 px-5"
        disabled={disabled}
      >
        <Filter className="h-4 w-4" aria-hidden="true" />
        Filter
      </Button>

      <Button
        type="button"
        variant="outline"
        className="mt-auto h-10 gap-2 px-4"
        disabled={disabled}
        onClick={clearFilters}
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        Clear
      </Button>
    </form>
  );
}
