"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CatalogPickerRow } from "./catalog-picker-row";
import { Input } from "@/components/ui/input";

import { useCatalogPage } from "../hooks/useCatalogPage";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import type { PickedItem, RuleKind } from "../types";

interface Props {
  kind: RuleKind;
  selected: Map<string, PickedItem>;
  disabledIds: string[];
  onToggle: (item: PickedItem) => void;
}

export function ItemPicker({ kind, selected, disabledIds, onToggle }: Props) {
  const [input, setInput] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const query = input.trim();
  const search = useDebouncedValue(query);
  const { data, pageInfo, loading, unavailable } = useCatalogPage(kind, page, limit, search, query === search);
  const categories = kind === "category";
  const placeholder = categories ? "Search categories" : "Search item name or code";
  const disabled = new Set(disabledIds);
  const currentPage = data?.page ?? page;
  const totalPages = Math.max(1, pageInfo?.totalPages ?? 1);

  return (
    <div className="min-w-0 space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted" />
          <Input
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              setPage(1);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.preventDefault();
            }}
            aria-label={placeholder}
            placeholder={placeholder}
            className="h-9 bg-background pl-8 text-sm"
          />
        </div>
        <label className="flex shrink-0 items-center justify-between gap-2 text-xs text-muted">
          <span>Per page</span>
          <select
            value={limit}
            onChange={(event) => {
              setLimit(Number(event.target.value));
              setPage(1);
            }}
            className="h-9 rounded-lg border border-gray-300 bg-surface px-2 text-sm text-text focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/30"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </label>
      </div>

      <div aria-busy={loading} className="max-h-[46dvh] overflow-y-auto rounded-md border border-gray-200">
        {loading ? (
          <div role="status" className="flex items-center justify-center gap-2 px-3 py-5 text-sm text-muted">
            <Loader2 aria-hidden="true" className="size-4 motion-safe:animate-spin" /> Loading…
          </div>
        ) : !data?.items.length ? (
          <p role="status" className="px-3 py-5 text-center text-sm text-muted">
            {unavailable ? "Catalog unavailable." : "No matching items."}
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {data.items.map((item) => (
              <CatalogPickerRow
                key={item.itemId}
                kind={kind}
                item={item}
                added={disabled.has(item.itemId)}
                checked={selected.has(item.itemId)}
                onToggle={onToggle}
              />
            ))}
          </ul>
        )}
      </div>

      {pageInfo && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <p role="status" className="tabular-nums">
            {pageInfo.total} {pageInfo.total === 1 ? "record" : "records"}
          </p>
          {totalPages > 1 && (
            <nav aria-label={categories ? "Category catalog pagination" : "Product catalog pagination"} className="ml-auto flex items-center gap-1">
              <Button
                type="button" size="sm" variant="outline" className="size-8 px-0"
                aria-label="Previous page" disabled={loading || currentPage <= 1} onClick={() => setPage(currentPage - 1)}
              >
                <ChevronLeft aria-hidden="true" className="size-4" />
              </Button>
              <span className="px-1 tabular-nums">Page {currentPage} of {totalPages}</span>
              <Button
                type="button" size="sm" variant="outline" className="size-8 px-0"
                aria-label="Next page" disabled={loading || currentPage >= totalPages} onClick={() => setPage(currentPage + 1)}
              >
                <ChevronRight aria-hidden="true" className="size-4" />
              </Button>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}
