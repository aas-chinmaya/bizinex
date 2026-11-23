"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import Link from "next/link";

import { Pagination, Search, TableToolbar } from "@/components/data-table";
import { FormField } from "@/components/form";
import { notify } from "@/lib/toast";
import { productVariantService } from "../../../services/product-variant.service";
import DeleteProductVariantModal from "./DeleteProductVariantModal";
import ProductVariantTable from "./ProductVariantTable";
import type {
  ProductVariantProductOption,
  ProductVariantRecord,
} from "../../../types";

const PAGE_SIZE = 10;

export default function ProductVariantListPage() {
  const [products, setProducts] = useState<ProductVariantProductOption[]>([]);
  const [records, setRecords] = useState<ProductVariantRecord[]>([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [productsLoading, setProductsLoading] = useState(true);
  const [variantsLoading, setVariantsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    sku: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setProductsLoading(true);
      setError(null);
      try {
        const result = await productVariantService.getProducts();
        if (active) setProducts(result);
      } catch (failure) {
        if (active) {
          const message =
            failure instanceof Error
              ? failure.message
              : "Could not load products.";
          setError(message);
          notify.error(message);
        }
      } finally {
        if (active) setProductsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [reload]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setRecords([]);
      setPage(1);
      setError(null);
      if (!selectedProductId) {
        setVariantsLoading(false);
        return;
      }

      setVariantsLoading(true);
      try {
        const selectedProduct = products.find(
          (product) => product.id === selectedProductId,
        );
        const result = await productVariantService.getByProduct(
          selectedProductId,
          selectedProduct,
        );
        if (active) setRecords(result);
      } catch (failure) {
        if (active) {
          const message =
            failure instanceof Error
              ? failure.message
              : "Could not load product variants.";
          setError(message);
          notify.error(message);
        }
      } finally {
        if (active) setVariantsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [products, reload, selectedProductId]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return records;
    return records.filter(
      (record) =>
        record.productName.toLowerCase().includes(query) ||
        record.sku.toLowerCase().includes(query) ||
        record.attributes.some(
          (attribute) =>
            attribute.name.toLowerCase().includes(query) ||
            attribute.value.toLowerCase().includes(query),
        ),
    );
  }, [records, search]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRecords = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const selectedProduct = products.find(
    (product) => product.id === selectedProductId,
  );

  useEffect(() => setPage(1), [search]);
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  return (
    <main className="space-y-5 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-white p-5 shadow-sm">
        <div>
          <p className="text-sm font-medium text-primary">PRODUCT CATALOG</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">
            Product variants
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View and manage variants assigned to products.
          </p>
        </div>
        <Link
          href="/items/product-variant/create"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Add variant
        </Link>
      </header>

      <section className="space-y-4 rounded-2xl border bg-white p-4 shadow-sm sm:p-5">
        <TableToolbar>
          <div className="w-full max-w-xl">
            <Search
              value={search}
              onChange={setSearch}
              placeholder="Search variants"
            />
          </div>
          <p className="text-sm text-slate-500">
            {selectedProductId
              ? `${filtered.length} ${
                  filtered.length === 1 ? "variant" : "variants"
                }`
              : "Choose a product to view variants"}
          </p>
        </TableToolbar>

        <FormField label="Product" required>
          <select
            value={selectedProductId}
            disabled={productsLoading}
            onChange={(event) => {
              setSelectedProductId(event.target.value);
              setSearch("");
            }}
            className="h-11 w-full max-w-xl rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:bg-slate-100"
          >
            <option value="">
              {productsLoading ? "Loading products..." : "Select a product"}
            </option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.itemName}
                {product.itemCode ? ` (${product.itemCode})` : ""}
              </option>
            ))}
          </select>
        </FormField>

        {selectedProduct && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-sm font-semibold text-slate-900">
              {selectedProduct.itemName}
            </p>
            {selectedProduct.itemCode && (
              <p className="mt-0.5 text-xs text-slate-500">
                Product code: {selectedProduct.itemCode}
              </p>
            )}
          </div>
        )}

        {error ? (
          <div className="rounded-xl border border-red-100 bg-red-50 p-8 text-center">
            <p role="alert" className="text-sm text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => setReload((current) => current + 1)}
              className="mt-3 text-sm font-medium text-red-700 underline"
            >
              Try again
            </button>
          </div>
        ) : (
          <ProductVariantTable
            records={pageRecords}
            loading={productsLoading || variantsLoading}
            loadingMessage={
              productsLoading
                ? "Loading products..."
                : "Loading product variants..."
            }
            selectedProductId={selectedProductId}
            search={search}
            page={page}
            pageSize={PAGE_SIZE}
            onDelete={(record) =>
              setDeleteTarget({ id: record.id, sku: record.sku })
            }
          />
        )}

        {!productsLoading && !variantsLoading && !error && filtered.length > 0 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            totalRecords={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        )}
      </section>
      <DeleteProductVariantModal
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        productId={selectedProductId}
        variantId={deleteTarget?.id ?? ""}
        sku={deleteTarget?.sku ?? ""}
        onDeleteSuccess={() => setReload((current) => current + 1)}
      />
    </main>
  );
}
