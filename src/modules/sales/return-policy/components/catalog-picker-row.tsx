"use client";

import { CatalogThumbnail } from "./catalog-thumbnail";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/components/ui/utils";
import type { CatalogItem } from "../api/catalog-picker.api";
import type { PickedItem, RuleKind } from "../types";

interface Props {
  kind: RuleKind;
  item: CatalogItem;
  added: boolean;
  checked: boolean;
  onToggle: (item: PickedItem) => void;
}

export function CatalogPickerRow({ kind, item, added, checked, onToggle }: Props) {
  const { itemId, name, sku } = item;
  const classification = [item.category, item.subCategory].filter(Boolean).join(" / ");

  return (
    <li>
      <label
        className={cn(
          "grid min-w-0 grid-cols-[auto_auto_minmax(0,1fr)] items-start gap-2.5 px-3 py-2.5 text-sm sm:items-center sm:gap-3",
          added ? "cursor-not-allowed bg-background" : checked ? "cursor-pointer bg-secondary" : "cursor-pointer hover:bg-background",
        )}
      >
        <Checkbox
          className="mt-2.5 sm:mt-0"
          checked={added || checked}
          disabled={added}
          onCheckedChange={() => onToggle({ itemId, name, sku, image: item.image })}
        />
        <CatalogThumbnail kind={kind} image={item.image} className="size-11 sm:size-14" />
        <span className="grid min-w-0 gap-1.5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] sm:items-center sm:gap-3">
          <span className="min-w-0">
            <span className="block break-words font-medium text-text">{name}</span>
            {sku && <span className="block break-words text-xs text-gray-700">{sku}</span>}
          </span>
          <span className="min-w-0 break-words text-xs text-gray-700">
            {classification && <span className="block">{classification}</span>}
            {item.brand && <span className="block">{item.brand}</span>}
            {item.barcode && <span className="block">Barcode {item.barcode}</span>}
            {item.categoryType && <span className="rounded bg-secondary px-1.5 py-0.5 text-text">{item.categoryType === "PRODUCT" ? "Product" : "Service"}</span>}
          </span>
          <span className="flex flex-wrap gap-1 text-xs text-muted sm:justify-end">
            {item.active === false && <span className="rounded bg-background px-1.5 py-0.5">Inactive</span>}
            {added && <span className="rounded bg-secondary px-1.5 py-0.5 text-text">Already added</span>}
          </span>
        </span>
      </label>
    </li>
  );
}
