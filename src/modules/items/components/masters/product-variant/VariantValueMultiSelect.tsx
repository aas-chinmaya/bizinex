"use client";

import { useState } from "react";
import { ChevronDown, Trash2, X } from "lucide-react";

import { FormField } from "@/components/form";
import type { ProductVariantValueOption } from "../../../types";

interface Props {
  variantName: string;
  options: ProductVariantValueOption[];
  selectedIds: string[];
  onChange: (selectedIds: string[]) => void;
  onRemove?: () => void;
  error?: string;
}

export default function VariantValueMultiSelect({
  variantName,
  options,
  selectedIds,
  onChange,
  onRemove,
  error,
}: Props) {
  const [open, setOpen] = useState(false);
  const selectedOptions = options.filter((option) =>
    selectedIds.includes(option.id),
  );

  const toggleOption = (id: string) => {
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((selectedId) => selectedId !== id)
        : [...selectedIds, id],
    );
  };

  return (
    <FormField label={`${variantName} values`} required error={error}>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="relative">
            <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1.5 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
              {selectedOptions.map((option) => (
                <span
                  key={option.id}
                  className="inline-flex items-center gap-1 rounded-full bg-slate-100 py-1 pl-2.5 pr-1 text-xs font-medium text-slate-700"
                >
                  {option.value}
                  <button
                    type="button"
                    aria-label={`Remove ${option.value}`}
                    onClick={() => toggleOption(option.id)}
                    className="rounded-full p-0.5 text-slate-400 transition hover:bg-white hover:text-red-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <button
                type="button"
                aria-expanded={open}
                aria-haspopup="listbox"
                onClick={() => setOpen((current) => !current)}
                disabled={options.length === 0}
                className="inline-flex min-h-7 flex-1 items-center justify-between gap-2 px-1 text-left text-sm outline-none disabled:cursor-not-allowed"
              >
                <span
                  className={
                    selectedOptions.length ? "text-slate-500" : "text-slate-400"
                  }
                >
                  {options.length === 0
                    ? "No values available"
                    : selectedOptions.length
                      ? "Add value"
                      : `Select ${variantName.toLowerCase()} values`}
                </span>
                <ChevronDown className="h-4 w-4 flex-none text-slate-400" />
              </button>
            </div>

            {open && options.length > 0 && (
              <div
                role="listbox"
                aria-multiselectable="true"
                className="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
              >
                {options.map((option) => (
                  <label
                    key={option.id}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(option.id)}
                      onChange={() => toggleOption(option.id)}
                      className="h-4 w-4 rounded border-slate-300 accent-primary"
                    />
                    {option.value}
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${variantName} variant`}
            className="inline-flex h-11 w-11 flex-none items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-red-200 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </FormField>
  );
}
