"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Loader2, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useInventoryItems } from "@/modules/sales/shared/hooks/use-inventory-items";
import type { SelectedItem } from "@/modules/sales/shared/types/selected-item";

export type { SelectedItem };

export type ItemSearchSelectProps = {
  onSelect: (item: SelectedItem | null) => void;
  onQueryChange?: (query: string) => void;
  onOpenChange?: (open: boolean) => void;
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  showStock?: boolean;
  stockLabel?: string;
  localItems?: SelectedItem[];
  /** Visual error state (red border) – validation owned by parent */
  error?: boolean;
};

const DEBOUNCE_MS = 300;

export default function ItemSearchSelect({
  onSelect,
  onQueryChange,
  onOpenChange,
  value = "",
  placeholder = "Search products or services...",
  disabled = false,
  className = "",
  showStock = false,
  stockLabel = "Stock",
  localItems,
  error = false,
}: ItemSearchSelectProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState(value);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<SelectedItem | null>(null);

  // Keep display in sync when parent sets value (e.g. edit mode)
  useEffect(() => {
    if (value !== query && !open) {
      setQuery(value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // Debounce search for API
  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedSearch(query.trim());
    }, DEBOUNCE_MS);
    return () => window.clearTimeout(t);
  }, [query]);

  const inventory = useInventoryItems({
    search: debouncedSearch,
    page: 1,
    limit: 50,
    enabled: !localItems && (open || debouncedSearch.length > 0),
  });

  const items = localItems ?? inventory.items;
  const isBusy = !localItems && (inventory.loading || inventory.fetching);
  const loadError = !localItems && inventory.error;

  // Outside click
  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        onOpenChange?.(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [onOpenChange]);

  const filteredItems = useMemo(() => {
    // Server already filtered by search; light client filter as safety
    const search = query.trim().toLowerCase();
    if (!search) return items;
    return items.filter((item) =>
      [
        item.name,
        item.code,
        item.hsnSacCode ?? "",
        item.description ?? "",
        localItems ? (item.batchNumber ?? "") : "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(search),
    );
  }, [items, localItems, query]);

  function updateQuery(next: string) {
    setQuery(next);
    setOpen(true);
    onOpenChange?.(true);
    onQueryChange?.(next);
    if (selected) {
      setSelected(null);
      onSelect(null);
    }
  }

  function selectItem(item: SelectedItem) {
    setSelected(item);
    setQuery(item.name);
    setOpen(false);
    onOpenChange?.(false);
    onSelect(item);
  }

  function clearSelection() {
    setSelected(null);
    setQuery("");
    setOpen(true);
    onOpenChange?.(true);
    onQueryChange?.("");
    onSelect(null);
  }

  const totalResults = filteredItems.length;

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 z-10 size-3.5 -translate-y-1/2 text-slate-400" />
        <Input
          type="text"
          value={query}
          disabled={disabled}
          placeholder={placeholder}
          onFocus={() => {
            setOpen(true);
            onOpenChange?.(true);
          }}
          onChange={(e) => updateQuery(e.target.value)}
          className={`h-8 bg-white pl-8 pr-14 text-xs ${
            error
              ? "border-red-500 focus-visible:ring-red-300"
              : "border-slate-200"
          }`}
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          aria-invalid={error || undefined}
        />
        <div className="absolute right-1.5 top-1/2 grid -translate-y-1/2 grid-cols-[auto_auto] items-center gap-0.5 bg-white">
          {query && !disabled ? (
            <button
              type="button"
              onClick={clearSelection}
              className="grid size-6 cursor-pointer place-items-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              aria-label="Clear selection"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
          {isBusy ? (
            <Loader2 className="size-3.5 animate-spin text-slate-400" />
          ) : (
            <ChevronDown className="size-3.5 text-slate-400" />
          )}
        </div>
      </div>

      {open && !disabled ? (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 flex max-h-64 flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-lg">
          <div className="sticky top-0 z-10 flex shrink-0 items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-3 py-1.5">
            <span className="text-[11px] font-medium text-slate-600">
              {isBusy
                ? "Loading..."
                : loadError
                  ? "Failed to load"
                  : `${totalResults} item${totalResults === 1 ? "" : "s"}`}
            </span>
          </div>

          <div className="overflow-y-auto overscroll-contain">
            {loadError ? (
              <p className="p-3 text-xs text-red-600">
                Failed to load inventory items.
              </p>
            ) : filteredItems.length === 0 && !isBusy ? (
              <p className="p-3 text-xs text-slate-500">No items found.</p>
            ) : (
              filteredItems.map((item) => {
                const isActive = selected?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectItem(item)}
                    className={`flex w-full items-start gap-2 border-b border-slate-50 px-3 py-2 text-left last:border-b-0 hover:bg-slate-50 ${
                      isActive ? "bg-primary/5" : ""
                    }`}
                    role="option"
                    aria-selected={isActive}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-medium text-slate-900">
                          {item.name}
                        </span>
                        <span className="shrink-0 rounded bg-slate-100 px-1 py-0.5 text-[10px] text-slate-500">
                          {item.type === "SERVICE" ? "Service" : "Product"}
                        </span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap gap-x-2 text-[10px] text-slate-500">
                        {item.code ? <span>Code: {item.code}</span> : null}
                        {item.hsnSacCode ? (
                          <span>HSN/SAC: {item.hsnSacCode}</span>
                        ) : null}
                        {localItems && item.batchNumber ? (
                          <span>Batch: {item.batchNumber}</span>
                        ) : null}
                        <span>Rate: {item.rate}</span>
                        {item.unit ? <span>Unit: {item.unit}</span> : null}
                        {item.taxRate > 0 ? (
                          <span>GST: {item.taxRate}%</span>
                        ) : null}
                      </div>
                      {showStock && item.stock != null ? (
                        <div className="mt-0.5 text-[10px] text-slate-500">
                          {stockLabel}: {item.stock}
                        </div>
                      ) : null}
                    </div>
                    {isActive ? (
                      <Check className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
