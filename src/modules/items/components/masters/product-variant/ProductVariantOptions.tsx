"use client";

import { FormField } from "@/components/form";
import type {
  ProductVariantProductOption,
  ProductVariantTypeOption,
  ProductVariantValueOption,
} from "../../../types";
import VariantValueMultiSelect from "./VariantValueMultiSelect";

export interface ProductVariantSelectionRow {
  rowId: number;
  typeId: string;
  valueIds: string[];
}

interface Props {
  products: ProductVariantProductOption[];
  productId: string;
  loading: boolean;
  productDisabled?: boolean;
  onProductChange: (productId: string) => void;
  productError?: string;
  typeError?: string;
  selectionErrors?: Record<number, { value?: string }>;
  types: ProductVariantTypeOption[];
  values: ProductVariantValueOption[];
  selections: ProductVariantSelectionRow[];
  onAddType: (typeId: string) => void;
  onRemove: (rowId: number) => void;
  onChange: (
    rowId: number,
    changes: Partial<Pick<ProductVariantSelectionRow, "valueIds">>,
  ) => void;
}

const inputClass =
  "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";

export default function ProductVariantOptions({
  products,
  productId,
  loading,
  productDisabled = false,
  onProductChange,
  productError,
  typeError,
  selectionErrors = {},
  types,
  values,
  selections,
  onAddType,
  onRemove,
  onChange,
}: Props) {
  const productField = (
    <FormField
      label="Product"
      required
      error={productError}
      className="min-w-0"
    >
      <select
        id="productId"
        value={productId}
        disabled={loading || productDisabled}
        onChange={(event) => onProductChange(event.target.value)}
        className={inputClass}
      >
        <option value="">
          {loading
            ? "Loading products..."
            : products.length
              ? "Select a product"
              : "No matching products"}
        </option>
        {products.map((product) => (
          <option key={product.id} value={product.id}>
            {product.itemName}
            {product.itemCode ? ` (${product.itemCode})` : ""}
          </option>
        ))}
      </select>
    </FormField>
  );

  return (
    <section className="space-y-4 border-t border-slate-100 pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-slate-900">Variant options</h2>
          <p className="text-sm text-slate-500">
            Select a product and variant type, then choose its values.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 sm:items-start">
        {productField}
        <FormField label="Variant Type" required error={typeError}>
          <select
            id="variant-type"
            value=""
            disabled={!productId || types.length === 0}
            onChange={(event) => onAddType(event.target.value)}
            className={inputClass}
          >
            <option value="">
              {!productId
                ? "Select a product first"
                : types.length === 0
                  ? "No variant types available"
                  : "Select a variant type"}
            </option>
            {types.map((type) => {
              const alreadySelected = selections.some(
                (selection) => selection.typeId === type.id,
              );
              return (
                <option
                  key={type.id}
                  value={type.id}
                  disabled={alreadySelected}
                >
                  {type.variantTypeName}
                </option>
              );
            })}
          </select>
        </FormField>
      </div>

      {productId && types.length === 0 && (
        <p className="text-sm text-slate-500">
          No variant types are configured for this product.
        </p>
      )}

      {selections.length > 0 && (
        <div className="space-y-4 border-t border-slate-100 pt-4">
          {selections.map((selection) => {
            const selectedType = types.find(
              (type) => type.id === selection.typeId,
            );
            if (!selectedType) return null;

            const typeValues = values
              .filter((value) => value.variantTypeId === selection.typeId)
              .sort((a, b) => a.displayOrder - b.displayOrder);

            return (
              <VariantValueMultiSelect
                key={selection.rowId}
                variantName={selectedType.variantTypeName}
                options={typeValues}
                selectedIds={selection.valueIds}
                onChange={(valueIds) =>
                  onChange(selection.rowId, { valueIds })
                }
                onRemove={() => onRemove(selection.rowId)}
                error={selectionErrors[selection.rowId]?.value}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
