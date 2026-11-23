"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { FormError } from "@/components/form";
import { notify } from "@/lib/toast";
import { productVariantService } from "../../../services/product-variant.service";
import type {
  CreateProductVariantPayload,
  ProductVariantProductOption,
  ProductVariantTypeOption,
  ProductVariantValueOption,
} from "../../../types";
import ProductVariantOptions, {
  type ProductVariantSelectionRow,
} from "./ProductVariantOptions";
import {
  buildEditSelections,
  buildProductVariantPayload,
  getProductVariantErrorMessage,
} from "./productVariantForm.helpers";
import ProductVariantFormHeader from "./ProductVariantFormHeader";

interface Options {
  products: ProductVariantProductOption[];
  types: ProductVariantTypeOption[];
  values: ProductVariantValueOption[];
}

const initialOptions: Options = { products: [], types: [], values: [] };
type SelectionErrors = Record<number, { value?: string }>;
interface ProductVariantFormProps {
  editProductId?: string;
}

export default function ProductVariantForm({
  editProductId,
}: ProductVariantFormProps) {
  const isEdit = Boolean(editProductId);
  const router = useRouter();
  const [options, setOptions] = useState(initialOptions);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadOptions, setReloadOptions] = useState(0);
  const [productId, setProductId] = useState(editProductId ?? "");
  const [productError, setProductError] = useState<string>();
  const [typeError, setTypeError] = useState<string>();
  const [selectionErrors, setSelectionErrors] = useState<SelectionErrors>({});
  const [selections, setSelections] = useState<ProductVariantSelectionRow[]>([]);
  const [nextRowId, setNextRowId] = useState(1);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const [products, types, values] = await Promise.all([
          productVariantService.getProducts(),
          productVariantService.getVariantTypes(),
          productVariantService.getVariantValues(),
        ]);
        if (!active) return;
        setOptions({ products, types, values });

        if (editProductId) {
          const selectedProduct = products.find(
            (item) => item.id === editProductId,
          );
          if (!selectedProduct) {
            throw new Error("The product for these variants could not be found.");
          }
          const records = await productVariantService.getByProduct(
            editProductId,
            selectedProduct,
          );
          const productTypes = types.filter(
            (type) =>
              !selectedProduct.subCategoryId ||
              !type.subCategoryId ||
              type.subCategoryId === selectedProduct.subCategoryId,
          );
          const editSelections = buildEditSelections(
            records,
            productTypes,
            values,
          );
          if (active) {
            setSelections(editSelections);
            setNextRowId(editSelections.length + 1);
          }
        }
      } catch (error) {
        if (active) {
          const message = getProductVariantErrorMessage(error);
          setLoadError(message);
          notify.error(message);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [editProductId, reloadOptions]);

  const product = options.products.find((item) => item.id === productId);
  const types = useMemo(
    () =>
      options.types.filter(
        (type) =>
          !product?.subCategoryId ||
          !type.subCategoryId ||
          type.subCategoryId === product.subCategoryId,
      ),
    [options.types, product],
  );

  const updateSelection = (
    rowId: number,
    changes: Partial<Pick<ProductVariantSelectionRow, "valueIds">>,
  ) => {
    setSelections((current) =>
      current.map((item) =>
        item.rowId === rowId ? { ...item, ...changes } : item,
      ),
    );
    setSelectionErrors((current) => {
      const rowError = current[rowId];
      if (!rowError) return current;
      const next = { ...rowError };
      if ("valueIds" in changes) delete next.value;
      const updated = { ...current };
      if (Object.keys(next).length > 0) updated[rowId] = next;
      else delete updated[rowId];
      return updated;
    });
  };

  const addTypeSelection = (typeId: string) => {
    if (!typeId || selections.some((selection) => selection.typeId === typeId)) return;
    setSelections((current) => [
      ...current,
      { rowId: nextRowId, typeId, valueIds: [] },
    ]);
    setNextRowId((current) => current + 1);
    setTypeError(undefined);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: SelectionErrors = {};
    selections.forEach((selection) => {
      const rowError: { value?: string } = {};
      if (selection.valueIds.length === 0) {
        rowError.value = "Select at least one variant value.";
      }
      if (Object.keys(rowError).length > 0) {
        nextErrors[selection.rowId] = rowError;
      }
    });
    const missingProduct = !productId;
    const missingTypes = selections.length === 0;
    setProductError(missingProduct ? "Select a product." : undefined);
    setTypeError(missingTypes ? "Select at least one variant type." : undefined);
    setSelectionErrors(nextErrors);
    if (missingProduct || missingTypes || Object.keys(nextErrors).length > 0) {
      notify.error("Complete the product and variant selections.");
      return;
    }

    let payload: CreateProductVariantPayload;
    try {
      payload = buildProductVariantPayload(selections, types, options.values);
    } catch (error) {
      notify.error(getProductVariantErrorMessage(error));
      return;
    }

    setSaving(true);
    try {
      if (isEdit) {
        await productVariantService.update(productId, payload);
      } else {
        await productVariantService.create(productId, payload);
      }
      notify.success(
        isEdit
          ? "Product variants updated successfully."
          : "Product variants added successfully.",
      );
      router.push("/items/product-variant");
    } catch (error) {
      notify.error(
        getProductVariantErrorMessage(
          error,
          "Could not save product variants.",
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <ProductVariantFormHeader
        isEdit={isEdit}
        onBack={() => router.back()}
      />

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border bg-white p-5 shadow-sm sm:p-7"
      >
        {loadError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <FormError message={loadError} />
            <button
              type="button"
              onClick={() => setReloadOptions((current) => current + 1)}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        <ProductVariantOptions
          products={options.products}
          productId={productId}
          loading={loading}
          productDisabled={isEdit}
          onProductChange={(nextProductId) => {
            setProductId(nextProductId);
            setProductError(undefined);
            setTypeError(undefined);
            setSelections([]);
            setSelectionErrors({});
            setNextRowId(1);
          }}
          productError={productError}
          typeError={typeError}
          selectionErrors={selectionErrors}
          types={types}
          values={options.values}
          selections={selections}
          onAddType={addTypeSelection}
          onRemove={(rowId) => {
            setSelections((current) =>
              current.filter((item) => item.rowId !== rowId),
            );
            setSelectionErrors((current) => {
              const next = { ...current };
              delete next[rowId];
              return next;
            });
            if (selections.length <= 1) {
              setTypeError("Select at least one variant type.");
            }
          }}
          onChange={updateSelection}
        />

        <footer className="flex justify-end gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || saving}
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving
              ? isEdit
                ? "Updating variants..."
                : "Saving variants..."
              : isEdit
                ? "Update variants"
                : "Save variants"}
          </button>
        </footer>
      </form>
    </main>
  );
}
