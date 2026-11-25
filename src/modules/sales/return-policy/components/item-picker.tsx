"use client";

import { useEffect, useState } from "react";
import { Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { cn } from "@/components/ui/utils";
import { useCategories } from "@/modules/items/hooks/useCategories";
import { useProducts } from "@/modules/items/hooks/useProducts";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import type { PickedItem, RuleKind } from "../types";

interface PickerProps {
  selected: Map<string, PickedItem>;
  disabledIds: string[];
  onToggle: (item: PickedItem) => void;
}

interface ListProps extends PickerProps {
  items: PickedItem[];
  loading: boolean;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onSearch: (value: string) => void;
  placeholder: string;
}

function PickerList({
  items,
  loading,
  page,
  totalPages,
  onPageChange,
  onSearch,
  placeholder,
  selected,
  disabledIds,
  onToggle,
}: ListProps) {
  const [input, setInput] = useState("");
  const debounced = useDebouncedValue(input.trim(), 300);

  useEffect(() => {
    onSearch(debounced);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.preventDefault();
          }}
          aria-label={placeholder}
          placeholder={placeholder}
          className="h-9 bg-white pl-9"
        />
      </div>

      <div className="max-h-48 overflow-y-auto rounded-lg border border-slate-200">
        {loading && items.length === 0 ? (
          <div className="flex items-center justify-center gap-2 px-3 py-6 text-sm text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading…
          </div>
        ) : items.length === 0 ? (
          <div role="status" className="px-3 py-6 text-center text-sm text-slate-600">No matching items</div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {items.map((item) => {
              const added = disabledIds.includes(item.itemId);
              return (
                <li key={item.itemId}>
                  <label
                    className={cn(
                      "flex items-center gap-3 px-3 py-1.5 text-sm",
                      added ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-slate-50"
                    )}
                  >
                    <Checkbox
                      checked={added || selected.has(item.itemId)}
                      disabled={added}
                      onCheckedChange={() => onToggle(item)}
                    />
                    <span className="flex-1">
                      <span className="font-medium text-slate-900">{item.name}</span>
                      {item.sku && <span className="ml-2 text-xs text-slate-500">{item.sku}</span>}
                    </span>
                    {added && <span className="text-xs text-slate-500">Already added</span>}
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <Button type="button" size="sm" variant="outline" disabled={page <= 1 || loading} onClick={() => onPageChange(page - 1)}>
              Prev
            </Button>
            <Button type="button" size="sm" variant="outline" disabled={page >= totalPages || loading} onClick={() => onPageChange(page + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function CategoryPicker(props: PickerProps) {
  const { categories, loading, page, totalPages, setPage, setSearch } = useCategories();
  const items: PickedItem[] = (categories ?? []).map((c: any) => ({
    itemId: String(c?.id ?? c?._id ?? c?.categoryId ?? ""),
    name: String(c?.name ?? c?.categoryName ?? c?.category_name ?? c?.title ?? c?.id ?? ""),
    sku: "",
  }));
  return (
    <PickerList
      {...props}
      items={items}
      loading={loading}
      page={page}
      totalPages={totalPages}
      onPageChange={setPage}
      onSearch={setSearch}
      placeholder="Search categories…"
    />
  );
}

function ProductPicker(props: PickerProps) {
  const { products, loading, page, totalPages, setPage, setSearch } = useProducts();
  const items: PickedItem[] = (products ?? []).map((p: any) => ({
    itemId: String(p?.id ?? ""),
    name: String(p?.name ?? p?.productName ?? p?.itemName ?? p?.title ?? p?.id ?? ""),
    sku: String(p?.sku ?? ""),
  }));
  return (
    <PickerList
      {...props}
      items={items}
      loading={loading}
      page={page}
      totalPages={totalPages}
      onPageChange={setPage}
      onSearch={setSearch}
      placeholder="Search product name or SKU…"
    />
  );
}

/** Category or product checklist (only the matching list hook runs). */
export function ItemPicker({ kind, ...props }: PickerProps & { kind: RuleKind }) {
  return kind === "category" ? <CategoryPicker {...props} /> : <ProductPicker {...props} />;
}



