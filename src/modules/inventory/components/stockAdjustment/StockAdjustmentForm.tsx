"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpFromLine,
  Check,
  LoaderCircle,
  Minus,
  Plus,
  Search,
} from "lucide-react";
import { Button, Card, Input, Label, Textarea } from "@/components/ui";
import { FormField } from "@/components/form";
import { notify } from "@/lib/toast";
import { useProductSearch } from "@/modules/inventory/hooks/useProductSearch";
import { useStockAdjustments } from "@/modules/inventory/hooks/useStockAdjustments";
import { getErrorMessage } from "@/modules/inventory/utils/stock-adjustment";
import type {
  InventoryProductOption,
  StockAdjustmentType,
} from "@/modules/inventory/types/stock-adjustment.types";

export default function StockAdjustmentForm() {
  const router = useRouter();
  const { save, saving } = useStockAdjustments({ fetchOnMount: false });
  const [query, setQuery] = useState("");
  const [product, setProduct] = useState<InventoryProductOption | null>(null);
  const [transactionType, setTransactionType] =
    useState<StockAdjustmentType>("STOCK_ADJUSTMENT_IN");
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState("");
  const [productSearchOpen, setProductSearchOpen] = useState(false);
  const productSearchRef = useRef<HTMLDivElement>(null);
  const {
    products,
    loading: searching,
    error: searchError,
  } = useProductSearch(query, productSearchOpen);

  const { currentQuantity, updatedQuantity } = useMemo(() => {
    if (
      product?.currentQuantity === null ||
      product?.currentQuantity === undefined
    ) {
      return { currentQuantity: null, updatedQuantity: null };
    }

    return {
      currentQuantity: product.currentQuantity,
      updatedQuantity:
        transactionType === "STOCK_ADJUSTMENT_IN"
          ? product.currentQuantity + quantity
          : product.currentQuantity - quantity,
    };
  }, [transactionType, product, quantity]);
  const exceedsAvailableStock =
    transactionType === "STOCK_ADJUSTMENT_OUT" &&
    currentQuantity !== null &&
    quantity > currentQuantity;

  const selectProduct = (selected: InventoryProductOption) => {
    setProduct(selected);
    setQuery(selected.name);
    setProductSearchOpen(false);
    setQuantity(1);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!product) {
      notify.error("Search for and select a product first.");
      return;
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      notify.error("Enter an adjustment quantity of at least 1.");
      return;
    }
    if (exceedsAvailableStock) {
      notify.error("Stock decrease cannot be greater than the current quantity.");
      return;
    }
    if (!reason.trim()) {
      notify.error("Enter a reason for this stock adjustment.");
      return;
    }

    try {
      await save({
        productId: product.id,
        transactionType,
        quantity,
        reason: reason.trim(),
      });
      notify.success("Stock adjustment created successfully.");
      router.push("/inventory/stock-adjustment");
    } catch (error) {
      const message =
        typeof error === "string"
          ? error
          : getErrorMessage(
              error,
              "Unable to create the stock adjustment. Please try again.",
            );
      notify.error(message);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-2"
        onClick={() => router.back()}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back
      </Button>
        <h1 className="text-3xl font-bold text-slate-900">
          Create Stock Adjustment
        </h1>
        <p className="text-sm text-slate-500">
          Select a product and record the stock change and reason.
        </p>
        {exceedsAvailableStock && (
          <p role="alert" className="mt-2 text-sm font-medium text-red-600">
            Decrease quantity cannot exceed the current stock.
          </p>
        )}
      </header>

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="p-6">
          <div className="space-y-6">
            <section className="rounded-xl">
              <div className="grid gap-5 md:grid-cols-2">
                <FormField>
                  <Label htmlFor="product-search">Product</Label>
                  <div
                    ref={productSearchRef}
                    className="relative"
                    onBlur={(event) => {
                      if (
                        !event.currentTarget.contains(
                          event.relatedTarget as Node | null,
                        )
                      ) {
                        setProductSearchOpen(false);
                        if (product && !query.trim()) {
                          setQuery(product.name);
                        }
                      }
                    }}
                  >
                    <Search
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-gray-400"
                      aria-hidden="true"
                    />
                    <Input
                      id="product-search"
                      value={query}
                      onFocus={() => {
                        if (product) setQuery("");
                        setProductSearchOpen(true);
                      }}
                      onChange={(event) => {
                        if (product) {
                          setProduct(null);
                        }
                        setQuery(event.target.value);
                        setProductSearchOpen(true);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          setProductSearchOpen(false);
                        }
                      }}
                      placeholder="Search product name or code..."
                      autoComplete="off"
                      role="combobox"
                      aria-expanded={productSearchOpen}
                      aria-controls="stock-adjustment-product-options"
                      aria-autocomplete="list"
                      className="pl-9"
                    />
                    {productSearchOpen && (
                      <div
                        id="stock-adjustment-product-options"
                        role="listbox"
                        className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
                      >
                        {searching ? (
                          <p className="px-3 py-3 text-sm text-gray-500">
                            Loading products…
                          </p>
                        ) : searchError ? (
                          <p
                            role="alert"
                            className="px-3 py-3 text-sm text-red-600"
                          >
                            {searchError}
                          </p>
                        ) : products.length ? (
                          products.map((result) => (
                            <button
                              key={result.id}
                              type="button"
                              role="option"
                              aria-selected={product?.id === result.id}
                              onClick={() => void selectProduct(result)}
                              className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
                            >
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-medium text-gray-800">
                                 Name: {result.name}
                                </span>
                                <span className="block text-xs text-gray-500">
                                  Code: {result.code}
                                </span>
                              </span>
                            
                            </button>
                          ))
                        ) : (
                          <p className="px-3 py-3 text-sm text-gray-500">
                            {query.trim()
                              ? "No products match your search."
                              : "No products available."}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </FormField>

                <fieldset className="space-y-2">
                  <legend className="text-sm font-medium text-gray-700">
                    Adjustment Type
                  </legend>
                  <div className="grid grid-cols-2 gap-3">
                    {(
                      [
                        {
                          value: "STOCK_ADJUSTMENT_IN",
                          title: "Increase",
                          Icon: ArrowDownToLine,
                          active:
                            "border-emerald-300 bg-emerald-50/60 ring-2 ring-emerald-100",
                          icon: "bg-emerald-100 text-emerald-700",
                        },
                        {
                          value: "STOCK_ADJUSTMENT_OUT",
                          title: "Decrease",
                          Icon: ArrowUpFromLine,
                          active:
                            "border-amber-300 bg-amber-50/60 ring-2 ring-amber-100",
                          icon: "bg-amber-100 text-amber-700",
                        },
                      ] as const
                    ).map(({ value, title, Icon, active, icon }) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={transactionType === value}
                        onClick={() => setTransactionType(value)}
                        className={`flex min-h-10 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                          transactionType === value
                            ? active
                            : "border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        <span
                          className={`flex size-6 items-center justify-center rounded-full ${icon}`}
                        >
                          <Icon size={14} aria-hidden="true" />
                        </span>
                        {title}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </div>
            </section>

            <section className="rounded-xl">
              <h2 className="text-xl font-semibold text-primary">Quantity</h2>
              <div className="mt-4 grid gap-5 md:grid-cols-2">
                <FormField>
                  <Label>Current Inventory Quantity</Label>
                  <div
                    className={`flex min-h-[76px] items-center justify-between rounded-lg border px-4 py-3 ${
                      exceedsAvailableStock
                        ? "border-red-200 bg-red-50"
                        : "border-gray-200 bg-gray-50"
                    }`}
                    aria-live="polite"
                  >
                    <div>
                   <p className="text-xl font-semibold tabular-nums text-gray-700">
  {currentQuantity === null
    ? "Stock unavailable"
    : currentQuantity.toLocaleString()}
</p>
<p className="text-xs text-gray-500">
  {product?.unit ?? "Select a product"}
</p>
                    </div>
                    {updatedQuantity !== null && (
                      <div className="text-right">
                        <p className="text-xs text-gray-500">
                          After adjustment
                        </p>
                        <p
                          className={`text-lg font-semibold tabular-nums ${
                            exceedsAvailableStock
                              ? "text-red-600"
                              : "text-primary"
                          }`}
                        >
                          {Math.max(0, updatedQuantity).toLocaleString()}
                        </p>
                      </div>
                    )}
                  </div>
                </FormField>

                <FormField>
                  <Label htmlFor="adjustment-quantity">
                    Adjustment Quantity
                  </Label>
                  <div className="flex items-center">
                    <button
                      type="button"
                      aria-label="Decrease adjustment quantity"
                      disabled={quantity <= 1}
                      onClick={() =>
                        setQuantity((value) => Math.max(1, value - 1))
                      }
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-l-lg border border-r-0 border-gray-300 text-gray-600 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus size={16} aria-hidden="true" />
                    </button>
                    <Input
                      id="adjustment-quantity"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      step={1}
                      value={quantity}
                      onChange={(event) =>
                        setQuantity(
                          event.target.value === ""
                            ? 0
                            : Number(event.target.value),
                        )
                      }
                      className="h-11 rounded-none text-center tabular-nums"
                      aria-describedby="quantity-preview"
                    />
                    <button
                      type="button"
                      aria-label="Increase adjustment quantity"
                      onClick={() => setQuantity((value) => value + 1)}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-r-lg border border-l-0 border-gray-300 text-gray-600 transition-colors hover:bg-gray-50"
                    >
                      <Plus size={16} aria-hidden="true" />
                    </button>
                    <span className="ml-3 text-sm text-gray-500">
                      {product?.unit ?? "units"}
                    </span>
                  </div>
                  <p id="quantity-preview" className="text-xs text-slate-500">
                    Enter the number of units to adjust.
                  </p>
                </FormField>

                <FormField className="md:col-span-2">
                  <Label htmlFor="adjustment-reason">Reason</Label>
                  <Textarea
                    id="adjustment-reason"
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    rows={4}
                    maxLength={500}
                    placeholder="Describe why this stock adjustment is needed..."
                    className="text-sm text-slate-800 placeholder:text-slate-400"
                  />
                  <p className="text-right text-xs text-slate-400">
                    {reason.length}/500
                  </p>
                </FormField>
              </div>
            </section>

          </div>
        </Card>

        <div className="mt-6 flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/inventory/stock-adjustment")}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={
              saving || !product || quantity < 1 || exceedsAvailableStock
            }
          >
            {saving ? (
              <LoaderCircle
                size={16}
                className="mr-2 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Check size={16} className="mr-2" aria-hidden="true" />
            )}
            {saving ? "Saving adjustment…" : "Save Adjustment"}
          </Button>
        </div>
      </form>
    </div>
  );
}
