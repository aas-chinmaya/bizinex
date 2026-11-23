import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { productVariantService } from "@/modules/items/services/product-variant.service";
import type { ProductVariantRecord } from "@/modules/items/types";
import {
  ITEM_FIELDS,
  type PurchaseEntry,
  type PurchaseEntryItem,
  type PurchaseEntryVariant,
} from "../../types/purchase.types";
import { formatDate, formatMoney, formatQty } from "../../utils/format";
import { getSerialNumbers } from "../../services/purchaseForm.service";
import { ui } from "../../utils/ui";
import type { PurchaseLookups } from "../../hooks/usePurchaseLookups";
import { getErrorMessage } from "../../services/purchase.service";
import PurchaseStatus from "./PurchaseStatus";

interface Props {
  entries: PurchaseEntry[];
  initialSelectedId?: string;
  onEdit: (entry: PurchaseEntry) => void;
  onAddToInventory: (entry: PurchaseEntry) => void;
  addingInventoryId: string | null;
  lookups: PurchaseLookups;
}

const MONEY_KEYS = new Set([
  "purchaseRate", "sellingPrice", "sellingRate", "discountAmount", "cgst", "sgst", "igst", "cess", "taxAmount", "lineTotal",
]);

const VARIANT_COLUMNS = [
  ["variantType", "Variant type"],
  ["variantValue", "Variant value"],
  ["sku", "SKU"],
  ["barcode", "Barcode"],
  ["status", "Variant status"],
  ["variantId", "Variant ID"],
  ["purchaseOrderItemId", "PO item ID"],
  ["orderedQuantity", "Ordered qty"],
  ["receivedQuantity", "Received qty"],
  ["acceptedQuantity", "Accepted qty"],
  ["rejectedQuantity", "Rejected qty"],
  ["freeQty", "Free qty"],
  ["totalQuantity", "Total qty"],
  ["serialNo", "Serial numbers"],
  ["batchNo", "Batch no"],
  ["mfgDate", "Mfg date"],
  ["expiryDate", "Expiry date"],
  ["purchaseRate", "Purchase rate"],
  ["sellingPrice", "Selling price"],
  ["discountPercentage", "Discount %"],
  ["discountAmount", "Discount amount"],
  ["cgst", "CGST"],
  ["sgst", "SGST"],
  ["igst", "IGST"],
  ["cess", "Cess"],
  ["taxAmount", "Tax amount"],
  ["lineTotal", "Line total"],
  ["binLocationId", "Bin location"],
] as const;

const INVENTORY_BATCH_COLUMNS = [
  ["batchNo", "Batch no", "text"],
  ["manufacturingDate", "Manufacturing date", "date"],
  ["expiryDate", "Expiry date", "date"],
  ["quantity", "Quantity", "number"],
  ["availableQuantity", "Available quantity", "number"],
  ["reservedQuantity", "Reserved quantity", "number"],
  ["damagedQuantity", "Damaged quantity", "number"],
  ["purchaseRate", "Purchase rate", "number"],
  ["sellingRate", "Selling rate", "number"],
] as const;

const display = (key: string, type: string, value: unknown) => {
  if (Array.isArray(value)) return value.join(", ") || "—";
  if (value === null || value === undefined || value === "") return "—";
  if (type === "date" && typeof value === "string") return formatDate(value);
  if (MONEY_KEYS.has(key) && (typeof value === "string" || typeof value === "number")) {
    return formatMoney(value);
  }
  if (type === "number" && (typeof value === "string" || typeof value === "number")) {
    return key === "discountPercentage" ? `${formatQty(value)}%` : formatQty(value);
  }
  if (typeof value === "boolean") return value ? "Active" : "Inactive";
  return typeof value === "string" || typeof value === "number" ? String(value) : "—";
};

/** Pick an entry on the left, see everything about it on the right. */
export default function DetailView({ entries, initialSelectedId, onEdit, onAddToInventory, addingInventoryId, lookups }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId ?? entries[0]?.id ?? null,
  );
  const selected = entries.find((e) => e.id === selectedId) ?? entries[0];
  const [variantAttributes, setVariantAttributes] = useState<
    Record<string, ProductVariantRecord["attributes"]>
  >({});
  const [variantLookupLoading, setVariantLookupLoading] = useState(false);
  const [variantLookupError, setVariantLookupError] = useState<string | null>(null);
  const fields = useMemo(() => new Map(ITEM_FIELDS.map((f) => [f.key, f])), []);

  useEffect(() => {
    if (!selected) return;

    let cancelled = false;
    const productIds = [
      ...new Set(
        selected.items
          .filter((item) => item.variants?.length)
          .map((item) => item.productId)
          .filter((productId): productId is string => Boolean(productId)),
      ),
    ];

    setVariantAttributes({});
    setVariantLookupError(null);
    if (productIds.length === 0) {
      setVariantLookupLoading(false);
      return () => {
        cancelled = true;
      };
    }

    setVariantLookupLoading(true);
    void Promise.all(
      productIds.map(async (productId) => ({
        productId,
        variants: await productVariantService.getByProduct(productId),
      })),
    )
      .then((results) => {
        if (cancelled) return;
        const attributesById: Record<string, ProductVariantRecord["attributes"]> = {};
        results.forEach(({ variants }) => {
          variants.forEach((variant) => {
            attributesById[variant.id] = variant.attributes;
          });
        });
        setVariantAttributes(attributesById);
      })
      .catch((error: unknown) => {
        if (!cancelled) setVariantLookupError(getErrorMessage(error));
      })
      .finally(() => {
        if (!cancelled) setVariantLookupLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selected]);

  if (!selected) return null;

  const lookupForKey = (key: string) => {
    switch (key) {
      case "productId": return lookups.products;
      case "category": return lookups.categories;
      case "subcategory": return lookups.subcategories;
      case "brand": return lookups.brands;
      case "variantType": return lookups.variantTypes;
      case "variantValue":
      case "variantId": return lookups.variantValues;
      case "unitId": return lookups.units;
      case "binLocationId": return lookups.binLocations;
      default: return [];
    }
  };
  const itemValue = (key: string, value: unknown) => {
    const label = lookups.lookupLabel(lookupForKey(key), value);
    if (label) return label;
    return display(key, fields.get(key)?.type ?? "text", value);
  };

  const vendorDetails: [string, string][] = [
    ["Vendor", lookups.vendorLabel(selected.vendorId) ?? "—"],
    ["Branch", lookups.branchLabel(selected.branchId) ?? "—"],
    ["Business", lookups.tenantLabel(selected.tenantId) ?? "—"],
    ["Invoice date", formatDate(selected.invoiceDate as string)],
    ["Entry date", formatDate(selected.entryDate as string)],
    ["Reference", String(selected.referenceNo ?? "—")],
  ];
  const amounts: [string, string][] = [
    ["Subtotal", formatMoney(selected.subtotal)],
    ["Discount", formatMoney(selected.discount)],
    ["Taxable", formatMoney(selected.taxableAmount)],
    ["CGST", formatMoney(selected.cgst)],
    ["SGST", formatMoney(selected.sgst)],
    ["IGST", formatMoney(selected.igst)],
    ["Cess", formatMoney(selected.cess)],
    ["Round off", formatMoney(selected.roundOff)],
    ["Paid", formatMoney(selected.paidAmount)],
    ["Balance", formatMoney(selected.balanceAmount)],
  ];
  const variantCount = selected.items.reduce(
    (count, item) => count + Math.max(item.variants?.length ?? 0, 1),
    0,
  );

  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[280px_minmax(0,1fr)]">
      <ul
        className="m-0 max-h-72 list-none divide-y divide-slate-100 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 xl:sticky xl:top-4 xl:max-h-[75vh]"
        aria-label="Purchase entries"
      >
        {entries.map((e) => {
          const active = e.id === selected.id;
          return (
            <li key={e.id}>
              <button
                type="button"
                aria-current={active}
                onClick={() => setSelectedId(e.id)}
                className={`grid w-full grid-cols-[1fr_auto] gap-x-3 gap-y-1 border-l-4 px-4 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${
                  active ? "border-primary bg-primary/5" : "border-transparent hover:bg-slate-50"
                }`}
              >
                <span className="truncate text-sm font-semibold text-slate-900">{e.invoiceNumber || "No invoice number"}</span>
                <span className="text-right text-sm font-medium tabular-nums text-slate-900">{formatMoney(e.grandTotal)}</span>
                <span className="col-span-2 text-xs text-slate-500">{formatDate(e.invoiceDate as string)}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50/60 px-5 py-4">
          <div className="flex items-center gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Purchase invoice</p>
              <h3 className="mt-0.5 text-lg font-semibold text-slate-900">{selected.invoiceNumber || "No invoice number"}</h3>
            </div>
            <PurchaseStatus entry={selected} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/purchase/manage-bills?purchaseEntryId=${encodeURIComponent(selected.id)}`}
              className={ui.btn}
            >
              Manage bill
            </Link>
            <button
              type="button"
              className={ui.btn}
              onClick={() => onAddToInventory(selected)}
              disabled={selected.status?.toUpperCase() === "COMPLETED" || addingInventoryId === selected.id}
            >
              {addingInventoryId === selected.id ? "Adding…" : "Add to inventory"}
            </button>
            <button type="button" className={ui.btnPrimary} onClick={() => onEdit(selected)}>
            Edit entry
            </button>
          </div>
        </header>

        <div className="space-y-6 p-4 sm:p-6">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-4 rounded-xl border border-slate-100 bg-slate-50/80 p-4 sm:grid-cols-3 lg:grid-cols-5">
            {amounts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-slate-500">{k}</dt>
                <dd className="text-sm font-medium tabular-nums text-slate-900">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap items-end justify-between gap-2 rounded-xl bg-primary/[0.045] px-4 py-3">
            <span className="text-sm font-medium text-slate-600">Grand total</span>
            <strong className="text-2xl font-bold tabular-nums text-slate-900">{formatMoney(selected.grandTotal)}</strong>
          </div>

          <section className="space-y-5 rounded-xl border border-slate-200 p-4 sm:p-5" aria-label="Vendor and item details">
            <header>
              <h4 className="text-base font-semibold text-slate-900">Vendor and item details</h4>
              <p className="mt-1 text-sm text-slate-500">
                {selected.items.length} items · {variantCount} variants
              </p>
            </header>

            <dl className="grid grid-cols-2 gap-x-5 gap-y-4 rounded-lg bg-slate-50 p-4 sm:grid-cols-3 xl:grid-cols-6">
              {vendorDetails.map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
                  <dd className="mt-1 break-words text-sm font-semibold text-slate-900" title={value}>{value}</dd>
                </div>
              ))}
            </dl>

            {variantLookupLoading && (
              <p className="text-sm text-slate-500" role="status">
                Loading variant names…
              </p>
            )}
            {variantLookupError && (
              <p className={ui.noticeError} role="alert">
                Variant names could not be loaded: {variantLookupError}
              </p>
            )}
            <div className="space-y-4">
              {selected.items.map((it, i) => {
                const product = it.product;
                const productName =
                  lookups.lookupLabel(lookups.products, it.productId) ??
                  product?.itemName ??
                  "Purchase item";
                const itemVariants: PurchaseEntryVariant[] = it.variants?.length
                  ? it.variants
                  : [{ ...it }];
                const productDetails: [string, string][] = [
                  ["Item code", display("itemCode", "text", product?.itemCode)],
                  ["Barcode", display("barcode", "text", product?.barcode)],
                  [
                    "Category",
                    itemValue("category", it.category ?? product?.categoryId),
                  ],
                  [
                    "Subcategory",
                    itemValue("subcategory", it.subcategory ?? product?.subCategoryId),
                  ],
                  ["Brand", itemValue("brand", it.brand ?? product?.brandId)],
                  ["Unit", itemValue("unitId", it.unitId)],
                  ["HSN code", display("hsnCode", "text", product?.hsnCode)],
                  [
                    "Product status",
                    product?.status === undefined
                      ? "—"
                      : product.status
                        ? "Active"
                        : "Inactive",
                  ],
                ];
                const variantRows = itemVariants.map((variant, variantIndex) => {
                  const variantFields: Record<string, unknown> = {
                    ...it,
                    ...variant,
                    productId: it.productId,
                    category: it.category ?? product?.categoryId,
                    subcategory: it.subcategory ?? product?.subCategoryId,
                    brand: it.brand ?? product?.brandId,
                  };
                  const variantId = String(
                    variant.variantId ?? variant.variant?.id ?? "",
                  );
                  const attributes = variantAttributes[variantId] ?? [];
                  const variantTypeNames = attributes
                    .map(
                      (attribute) =>
                        lookups.lookupLabel(
                          lookups.variantTypes,
                          attribute.attributeId,
                        ) ?? attribute.name,
                    )
                    .filter(Boolean);
                  const variantValueNames = attributes
                    .map(
                      (attribute) =>
                        lookups.lookupLabel(
                          lookups.variantValues,
                          attribute.attributeValueId,
                        ) ?? attribute.value,
                    )
                    .filter(Boolean);
                  if (variantTypeNames.length) {
                    variantFields.variantType = variantTypeNames.join(", ");
                  }
                  if (variantValueNames.length) {
                    variantFields.variantValue = variantValueNames.join(", ");
                  }
                  const variantSku = variant.sku ?? variant.variant?.sku;
                  const inventorySerialNumbers = (variant.inventorySerials ?? [])
                    .map((serial) => {
                      const serialNumber = serial.serialNumber ?? serial.serialNo;
                      return typeof serialNumber === "string" ? serialNumber : "";
                    })
                    .filter(Boolean);
                  const serialNumbers = getSerialNumbers(
                    variant.serialNumbers ?? variant.serialNo,
                  );
                  const values = VARIANT_COLUMNS.map(([key]) => {
                    if (key === "sku") return display(key, "text", variantSku);
                    if (key === "barcode") return display(key, "text", variant.barcode);
                    if (key === "variantId") return display(key, "text", variant.variantId);
                    if (key === "serialNo") {
                      return (
                        serialNumbers.join(", ") ||
                        inventorySerialNumbers.join(", ") ||
                        "—"
                      );
                    }
                    if (key === "status") {
                      return variant.variant?.isDeleted === undefined
                        ? "—"
                        : variant.variant.isDeleted
                          ? "Deleted"
                          : "Active";
                    }
                    if (key === "totalQuantity") {
                      return display(key, "number", variant.totalQuantity);
                    }
                    return itemValue(key, variantFields[key]);
                  });
                  return { key: variant.id ?? variantIndex, values };
                });
                const inventoryBatches = itemVariants.flatMap((variant) =>
                  (variant.inventoryBatches ?? []).map((batch) => ({
                    sku: display("sku", "text", variant.sku ?? variant.variant?.sku),
                    batch,
                  })),
                );
                const inventorySerials = itemVariants.flatMap((variant) =>
                  (variant.inventorySerials ?? []).map((serial) => ({
                    sku: display("sku", "text", variant.sku ?? variant.variant?.sku),
                    details: Object.entries(serial)
                      .map(([key, value]) => `${key}: ${display(key, "text", value)}`)
                      .join(" · "),
                  })),
                );
                return (
                  <article key={it.id ?? i} className="rounded-lg border border-slate-200 p-4">
                    <header className="mb-4 border-b border-slate-100 pb-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-semibold text-primary">
                          {i + 1}
                        </span>
                        <div className="min-w-0">
                          <h5 className="text-sm font-semibold text-slate-900">{productName}</h5>
                          {product?.description && (
                            <p className="mt-1 break-words text-xs text-slate-500">
                              {product.description.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()}
                            </p>
                          )}
                        </div>
                      </div>
                    </header>

                    <dl className="mb-4 grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg bg-slate-50/70 p-3 sm:grid-cols-3 lg:grid-cols-4">
                      {productDetails.map(([label, value]) => (
                        <div key={label} className="min-w-0">
                          <dt className="truncate text-xs text-slate-500">{label}</dt>
                          <dd className="mt-0.5 break-words text-sm font-medium text-slate-900" title={value}>
                            {value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <h6 className="mb-2 text-sm font-semibold text-slate-800">Variant details</h6>
                    <div className="overflow-x-auto rounded-lg border border-slate-200">
                      <table className="w-full min-w-[2200px] border-collapse text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600">
                          <tr>
                            {VARIANT_COLUMNS.map(([, label]) => (
                              <th key={label} className="whitespace-nowrap border-b border-slate-200 px-3 py-2 font-semibold">
                                {label}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {variantRows.map((row) => (
                            <tr key={row.key} className="border-b border-slate-100 last:border-0">
                              {row.values.map((value, valueIndex) => (
                                <td key={VARIANT_COLUMNS[valueIndex][0]} className="whitespace-nowrap px-3 py-2 text-slate-700">
                                  {value}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {inventoryBatches.length > 0 && (
                      <div className="mt-4">
                        <h6 className="mb-2 text-sm font-semibold text-slate-800">
                          Inventory batches ({inventoryBatches.length})
                        </h6>
                        <div className="overflow-x-auto rounded-lg border border-slate-200">
                          <table className="w-full min-w-[1100px] border-collapse text-left text-xs">
                            <thead className="bg-slate-50 text-slate-600">
                              <tr>
                                <th className="whitespace-nowrap border-b border-slate-200 px-3 py-2 font-semibold">SKU</th>
                                {INVENTORY_BATCH_COLUMNS.map(([, label]) => (
                                  <th key={label} className="whitespace-nowrap border-b border-slate-200 px-3 py-2 font-semibold">
                                    {label}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {inventoryBatches.map(({ sku, batch }, batchIndex) => (
                                <tr key={`${batch.batchNo ?? "batch"}-${batchIndex}`} className="border-b border-slate-100 last:border-0">
                                  <td className="whitespace-nowrap px-3 py-2 text-slate-700">{sku}</td>
                                  {INVENTORY_BATCH_COLUMNS.map(([key, , type]) => (
                                    <td key={key} className="whitespace-nowrap px-3 py-2 text-slate-700">
                                      {display(key, type, batch[key as keyof typeof batch])}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {inventorySerials.length > 0 && (
                      <div className="mt-4">
                        <h6 className="mb-2 text-sm font-semibold text-slate-800">
                          Inventory serials ({inventorySerials.length})
                        </h6>
                        <div className="overflow-x-auto rounded-lg border border-slate-200">
                          <table className="w-full min-w-[500px] border-collapse text-left text-xs">
                            <thead className="bg-slate-50 text-slate-600">
                              <tr>
                                <th className="whitespace-nowrap border-b border-slate-200 px-3 py-2 font-semibold">SKU</th>
                                <th className="whitespace-nowrap border-b border-slate-200 px-3 py-2 font-semibold">Serial details</th>
                              </tr>
                            </thead>
                            <tbody>
                              {inventorySerials.map(({ sku, details }, serialIndex) => (
                                <tr key={serialIndex} className="border-b border-slate-100 last:border-0">
                                  <td className="whitespace-nowrap px-3 py-2 text-slate-700">{sku}</td>
                                  <td className="px-3 py-2 text-slate-700">{details}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
