"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { productVariantService } from "@/modules/items/services/product-variant.service";
import type { ProductVariantRecord } from "@/modules/items/types";
import { useAppSelector } from "@/store/hooks";
import { usePurchase } from "../../hooks/usePurchase";
import {
  usePurchaseLookups,
  type PurchaseLookups,
} from "../../hooks/usePurchaseLookups";
import { entryToForm, formToPayload } from "../../services/purchaseForm.service";
import { getErrorMessage } from "../../services/purchase.service";
import type {
  ApiValue,
  PurchaseEntry,
  PurchaseEntryVariant,
  PurchasePayload,
} from "../../types/purchase.types";
import { formatDate, formatMoney } from "../../utils/format";
import { ui } from "../../utils/ui";

interface EntryAssignmentProps {
  entry: PurchaseEntry;
  locations: { value: string; label: string }[];
  lookups: PurchaseLookups;
  saving: boolean;
  onSave: (
    entry: PurchaseEntry,
    locationByItem: string[],
    locationByVariant: Record<string, string>,
  ) => void;
}

const selectedLocation = (value: ApiValue | undefined) => String(value ?? "");
const variantLocationKey = (itemIndex: number, variantIndex: number) =>
  `${itemIndex}:${variantIndex}`;
const hasVariantDetails = (variant: PurchaseEntryVariant) =>
  variant.purchaseRate !== undefined &&
  variant.purchaseRate !== null &&
  String(variant.purchaseRate).trim() !== "" &&
  Number.isFinite(Number(variant.purchaseRate)) &&
  Number(variant.purchaseRate) > 0;

const variantDescription = (
  variant: PurchaseEntryVariant,
  attributes: ProductVariantRecord["attributes"] = variant.variant?.attributes ?? [],
) => {
  if (attributes.length) {
    return attributes
      .map(({ name, value }) => `${name}: ${value}`)
      .join(" · ");
  }
  const typeAndValue = [variant.variantType, variant.variantValue]
    .filter((value) => value !== null && value !== undefined && String(value).trim())
    .map(String)
    .join(": ");
  return typeAndValue ||
    String(variant.sku ?? variant.variant?.sku ?? variant.variantId ?? "Variant");
};

const initialProductLocation = (item: PurchaseEntry["items"][number]) => {
  const itemLocation = selectedLocation(item.binLocationId);
  if (itemLocation) return itemLocation;

  const variantLocations = (item.variants ?? [])
    .filter(hasVariantDetails)
    .map((variant) => selectedLocation(variant.binLocationId))
    .filter(Boolean);
  return variantLocations.length > 0 &&
    variantLocations.every((location) => location === variantLocations[0])
    ? variantLocations[0]
    : "";
};

function EntryAssignment({
  entry,
  locations,
  lookups,
  saving,
  onSave,
}: EntryAssignmentProps) {
  const items = entry.items ?? [];
  const [isExpanded, setIsExpanded] = useState(false);
  const [locationByItem, setLocationByItem] = useState(() =>
    items.map(initialProductLocation),
  );
  const [locationByVariant, setLocationByVariant] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        items.flatMap((item, itemIndex) =>
          (item.variants ?? []).map((variant, variantIndex) => [
            variantLocationKey(itemIndex, variantIndex),
            selectedLocation(variant.binLocationId ?? item.binLocationId),
          ]),
        ),
      ),
  );
  const [attributesByVariantId, setAttributesByVariantId] = useState<
    Record<string, ProductVariantRecord["attributes"]>
  >({});
  const [attributeError, setAttributeError] = useState<string | null>(null);
  useEffect(() => {
    const currentItems = entry.items ?? [];
    setLocationByItem(currentItems.map(initialProductLocation));
    setLocationByVariant(
      Object.fromEntries(
        currentItems.flatMap((item, itemIndex) =>
          (item.variants ?? []).map((variant, variantIndex) => [
            variantLocationKey(itemIndex, variantIndex),
            selectedLocation(variant.binLocationId ?? item.binLocationId),
          ]),
        ),
      ),
    );
  }, [entry]);
  useEffect(() => {
    if (!isExpanded) return;

    let cancelled = false;
    const loadAttributes = async () => {
      const productIds = [
        ...new Set(
          (entry.items ?? []).flatMap((item) =>
            item.variants?.some(hasVariantDetails) &&
            typeof item.productId === "string" &&
            item.productId.trim()
              ? [item.productId]
              : [],
          ),
        ),
      ];
      const results = await Promise.all(
        productIds.map(async (productId) => {
          try {
            return {
              productId,
              variants: await productVariantService.getByProduct(productId),
            };
          } catch (error: unknown) {
            return { productId, error: getErrorMessage(error) };
          }
        }),
      );
      if (cancelled) return;

      const attributes: Record<string, ProductVariantRecord["attributes"]> = {};
      const errors: string[] = [];
      results.forEach((result) => {
        if ("error" in result) {
          errors.push(`Product ${result.productId}: ${result.error}`);
          return;
        }
        result.variants.forEach((variant) => {
          attributes[variant.id] = variant.attributes;
        });
      });
      setAttributesByVariantId(attributes);
      setAttributeError(errors.length ? errors.join(" ") : null);
    };

    void loadAttributes();
    return () => {
      cancelled = true;
    };
  }, [entry, isExpanded]);
  const allocationTargets = items.flatMap((item, itemIndex) => {
    const eligibleVariants = (item.variants ?? [])
      .map((variant, variantIndex) => ({ variant, variantIndex }))
      .filter(({ variant }) => hasVariantDetails(variant));
    if (eligibleVariants.length) {
      return eligibleVariants.map(({ variant, variantIndex }) => ({
        current: selectedLocation(variant.binLocationId ?? item.binLocationId),
        value: locationByVariant[variantLocationKey(itemIndex, variantIndex)] ?? "",
      }));
    }
    return item.variants?.length
      ? []
      : [{
          current: selectedLocation(item.binLocationId),
          value: locationByItem[itemIndex] ?? "",
        }];
  });
  const assignedCount = allocationTargets.filter(({ value }) => Boolean(value)).length;
  const canSave =
    allocationTargets.length > 0 &&
    allocationTargets.every(({ value }) => Boolean(value)) &&
    allocationTargets.some(({ current, value }) => value !== current);

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <header className="border-b border-slate-200 bg-slate-50/50 px-5 py-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-base font-semibold text-primary">
                {entry.invoiceNumber || "Purchase entry"}
              </span>
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold uppercase text-amber-700">
                {entry.status || "Pending"}
              </span>
            </div>
            <h3 className="mt-1 truncate text-sm font-medium text-slate-700">
              {lookups.vendorLabel(entry.vendorId) ?? "Vendor"}
            </h3>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-500">
              <span>Invoice date: {formatDate(entry.invoiceDate as string)}</span>
              {entry.referenceNo ? <span>Reference: {entry.referenceNo}</span> : null}
              {entry.branchId ? (
                <span>Branch: {lookups.branchLabel(entry.branchId) ?? "Branch name unavailable"}</span>
              ) : null}
            </div>
          </div>
          <div className="flex gap-6 text-sm sm:justify-end">
            <p><span className="text-slate-500">Total </span><strong className="tabular-nums text-slate-800">{formatMoney(entry.grandTotal)}</strong></p>
            <p><span className="text-slate-500">Due </span><strong className="tabular-nums text-slate-800">{formatMoney(entry.balanceAmount)}</strong></p>
            <button
              type="button"
              className={ui.btn}
              aria-expanded={isExpanded}
              onClick={() => setIsExpanded((expanded) => !expanded)}
            >
              {isExpanded ? "Hide bin allocation" : "Allocate bins"}
            </button>
          </div>
        </div>
      </header>

      {isExpanded && (
      <>
      <div className="overflow-x-auto">
        <div className="min-w-[760px]">
          <div className="grid grid-cols-[minmax(0,1fr)_120px_150px_160px_260px] gap-5 border-b border-slate-100 bg-primary/[0.04] px-6 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
            <span>Product / variant</span>
            <span>Quantity</span>
            <span>Unit</span>
            <span>Purchase rate</span>
            <span>Bin location</span>
          </div>
        {items.map((item, index) => {
          const selectedProductLocation = locationByItem[index] ?? "";
          const itemLocations =
            selectedProductLocation &&
            !locations.some((location) => location.value === selectedProductLocation)
              ? [{
                  value: selectedProductLocation,
                  label: item.binLocation?.locationType
                    ? `${item.binLocation?.binLocationId ?? selectedProductLocation} (${item.binLocation.locationType})`
                    : item.binLocation?.binLocationId ?? selectedProductLocation,
                }, ...locations]
              : locations;

          const eligibleVariants = (item.variants ?? [])
            .map((variant, variantIndex) => ({ variant, variantIndex }))
            .filter(({ variant }) => hasVariantDetails(variant));
          const setItemLocation = (location: string) => {
            setLocationByItem((current) =>
              current.map((value, itemIndex) =>
                itemIndex === index ? location : value,
              ),
            );
            setLocationByVariant((current) => {
              const next = { ...current };
              eligibleVariants.forEach(({ variantIndex }) => {
                next[variantLocationKey(index, variantIndex)] = location;
              });
              return next;
            });
          };

          return (
            <div key={item.id ?? `${entry.id}-item-${index}`} className="border-b border-slate-100 last:border-b-0">
              <div className="grid grid-cols-[minmax(0,1fr)_120px_150px_160px_260px] items-center gap-5 px-6 py-4">
              <div className="min-w-0 pr-2">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {lookups.lookupLabel(lookups.products, item.productId) ?? `Product ${index + 1}`}
                </p>
                {item.sku ? <p className="mt-1 truncate text-xs text-slate-500">SKU {item.sku}</p> : null}
                {eligibleVariants.length > 0 && (
                  <p className="mt-1 text-xs text-slate-500">
                    {eligibleVariants.length} variant{eligibleVariants.length === 1 ? "" : "s"} with a purchase rate
                  </p>
                )}
              </div>
              <div>
                <p className="text-sm font-semibold tabular-nums text-slate-800">
                  {String(item.acceptedQuantity ?? item.receivedQuantity ?? "—")}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">accepted</p>
              </div>
              <p className="truncate text-sm text-slate-600">
                {lookups.lookupLabel(lookups.units, item.unitId) ?? "Unit unavailable"}
              </p>
              <p className="text-sm tabular-nums text-slate-600">
                {item.purchaseRate === null || item.purchaseRate === undefined || item.purchaseRate === ""
                  ? "—"
                  : formatMoney(item.purchaseRate)}
              </p>
              <label className="flex flex-col gap-1">
                {item.variants?.length && eligibleVariants.length === 0 ? (
                  <span className="text-sm text-slate-400">
                    No variant has a purchase rate
                  </span>
                ) : (
                  <>
                    <span className="sr-only">Apply bin location to {lookups.lookupLabel(lookups.products, item.productId) ?? `product ${index + 1}`} and its variants</span>
                    <select
                      className={`${ui.input} h-11`}
                      value={locationByItem[index] ?? ""}
                      onChange={(event) => setItemLocation(event.target.value)}
                    >
                      <option value="">Choose a free bin location</option>
                      {itemLocations.map((location) => (
                        <option key={location.value} value={location.value}>
                          {location.label}
                        </option>
                      ))}
                    </select>
                  </>
                )}
              </label>
            </div>
            {eligibleVariants.length > 0 && (
              <div className="overflow-x-auto border-t border-slate-100 bg-slate-50/60">
                <table className="w-full min-w-[2400px] border-collapse text-left text-xs">
                  <thead className="text-slate-500">
                    <tr>
                      {[
                        "Variant",
                        "Variant ID",
                        "SKU",
                        "Barcode",
                        "Ordered",
                        "Received",
                        "Accepted",
                        "Rejected",
                        "Free qty",
                        "Total qty",
                        "Purchase rate",
                        "Selling price",
                        "Discount",
                        "Tax amount",
                        "Line total",
                        "CGST",
                        "SGST",
                        "IGST",
                        "Cess",
                        "Batch",
                        "PO item ID",
                        "Serial numbers",
                        "Manufactured",
                        "Expires",
                        "Bin location",
                      ].map((heading) => (
                        <th key={heading} className="whitespace-nowrap border-b border-slate-200 px-3 py-2.5 font-semibold">
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {eligibleVariants.map(({ variant, variantIndex }) => {
                      const key = variantLocationKey(index, variantIndex);
                      const currentVariantLocation = selectedLocation(
                        variant.binLocationId ?? item.binLocationId,
                      );
                      const variantLocation = locationByVariant[key] ?? "";
                      const variantOptions =
                        currentVariantLocation &&
                        !locations.some((location) => location.value === currentVariantLocation)
                          ? [{
                              value: currentVariantLocation,
                              label: variant.binLocation?.binLocationId ?? currentVariantLocation,
                            }, ...locations]
                          : locations;
                      const money = (value: ApiValue | undefined) =>
                        value === null || value === undefined || value === ""
                          ? "—"
                          : formatMoney(value);
                      const text = (value: ApiValue | undefined) =>
                        value === null || value === undefined || value === ""
                          ? "—"
                          : String(value);
                      const serials = variant.serialNo ?? variant.serialNumbers;
                      const serialText = Array.isArray(serials)
                        ? serials.join(", ") || "—"
                        : serials || "—";
                      const variantId = String(
                        variant.variantId ?? variant.variant?.id ?? "",
                      );
                      const attributes =
                        attributesByVariantId[variantId] ??
                        variant.variant?.attributes ??
                        [];
                      const description = variantDescription(variant, attributes);

                      return (
                        <tr
                          key={String(variant.variantId ?? variant.variant?.id ?? variantIndex)}
                          className="border-b border-slate-100 last:border-0"
                        >
                          <td className="whitespace-nowrap px-3 py-2.5 font-medium text-slate-700">
                            {description}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-slate-700">{text(variant.variantId ?? variant.variant?.id)}</td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-slate-700">{text(variant.sku ?? variant.variant?.sku)}</td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-slate-700">{text(variant.barcode)}</td>
                          <td className="px-3 py-2.5 tabular-nums text-slate-700">{text(variant.orderedQuantity)}</td>
                          <td className="px-3 py-2.5 tabular-nums text-slate-700">{text(variant.receivedQuantity)}</td>
                          <td className="px-3 py-2.5 tabular-nums text-slate-700">{text(variant.acceptedQuantity)}</td>
                          <td className="px-3 py-2.5 tabular-nums text-slate-700">{text(variant.rejectedQuantity)}</td>
                          <td className="px-3 py-2.5 tabular-nums text-slate-700">{text(variant.freeQty)}</td>
                          <td className="px-3 py-2.5 tabular-nums text-slate-700">{text(variant.totalQuantity)}</td>
                          <td className="whitespace-nowrap px-3 py-2.5 tabular-nums text-slate-700">{money(variant.purchaseRate)}</td>
                          <td className="whitespace-nowrap px-3 py-2.5 tabular-nums text-slate-700">{money(variant.sellingPrice)}</td>
                          <td className="whitespace-nowrap px-3 py-2.5 tabular-nums text-slate-700">
                            {variant.discountPercentage !== null && variant.discountPercentage !== undefined && variant.discountPercentage !== ""
                              ? `${text(variant.discountPercentage)}%`
                              : money(variant.discountAmount)}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 tabular-nums text-slate-700">{money(variant.taxAmount)}</td>
                          <td className="whitespace-nowrap px-3 py-2.5 tabular-nums text-slate-700">{money(variant.lineTotal)}</td>
                          <td className="whitespace-nowrap px-3 py-2.5 tabular-nums text-slate-700">{money(variant.cgst)}</td>
                          <td className="whitespace-nowrap px-3 py-2.5 tabular-nums text-slate-700">{money(variant.sgst)}</td>
                          <td className="whitespace-nowrap px-3 py-2.5 tabular-nums text-slate-700">{money(variant.igst)}</td>
                          <td className="whitespace-nowrap px-3 py-2.5 tabular-nums text-slate-700">{money(variant.cess)}</td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-slate-700">{text(variant.batchNo)}</td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-slate-700">{text(variant.purchaseOrderItemId)}</td>
                          <td className="max-w-72 px-3 py-2.5 text-slate-700">{String(serialText)}</td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-slate-700">{variant.mfgDate ? formatDate(String(variant.mfgDate)) : "—"}</td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-slate-700">{variant.expiryDate ? formatDate(String(variant.expiryDate)) : "—"}</td>
                          <td className="min-w-64 px-3 py-2">
                            <label>
                              <span className="sr-only">
                                Bin location for {description}
                              </span>
                              <select
                                className={`${ui.input} h-10`}
                                value={variantLocation}
                                onChange={(event) =>
                                  setLocationByVariant((current) => ({
                                    ...current,
                                    [key]: event.target.value,
                                  }))
                                }
                              >
                                <option value="">Choose a free bin location</option>
                                {variantOptions.map((location) => (
                                  <option key={location.value} value={location.value}>
                                    {location.label}
                                  </option>
                                ))}
                              </select>
                            </label>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            </div>
          );
        })}
        </div>
      </div>

      {attributeError && (
        <p className="border-t border-amber-100 bg-amber-50 px-6 py-3 text-sm text-amber-800" role="status">
          Some variant attributes could not be loaded: {attributeError}
        </p>
      )}
      <footer className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/40 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-sm text-slate-500">
          {assignedCount} of {allocationTargets.length} allocation
          {allocationTargets.length === 1 ? "" : "s"} assigned
        </p>
        <button
          type="button"
          className={`${ui.btnPrimary} h-11 w-full px-5 text-sm sm:w-auto`}
          disabled={!canSave || saving}
          onClick={() => onSave(entry, locationByItem, locationByVariant)}
        >
          {saving ? (
            <RefreshCw className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Check className="size-4" aria-hidden="true" />
          )}
          {saving ? "Saving…" : "Save bin locations"}
        </button>
      </footer>
      </>
      )}
    </article>
  );
}

export default function RackManage() {
  const {
    list,
    loading,
    error,
    loadAll,
    updateEntry,
  } = usePurchase();
  const lookups = usePurchaseLookups();
  const user = useAppSelector((state) => state.auth.user);
  const selectedTenantId = String(
    user?.selectedTenantId ?? user?.tenantId ?? "",
  );
  const [savingEntryId, setSavingEntryId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const selectedBranchId = String(user?.selectedBranchId ?? "");
  const contextKey = `${user?.id ?? ""}:${selectedTenantId}:${selectedBranchId}`;

  useEffect(() => {
    void loadAll(contextKey);
  }, [contextKey, loadAll]);

  const pendingEntries = useMemo(
    () => list.filter((entry) => entry.status?.toUpperCase() === "PENDING"),
    [list],
  );
  const pendingItemCount = pendingEntries.reduce(
    (total, entry) => total + (entry.items ?? []).reduce((itemTotal, item) => {
      const eligibleVariants = (item.variants ?? []).filter(hasVariantDetails);
      if (eligibleVariants.length) {
        return itemTotal + eligibleVariants.filter(
          (variant) =>
            !selectedLocation(variant.binLocationId ?? item.binLocationId),
        ).length;
      }
      return item.variants?.length || selectedLocation(item.binLocationId)
        ? itemTotal
        : itemTotal + 1;
    }, 0),
    0,
  );

  const saveLocations = useCallback(
    async (
      entry: PurchaseEntry,
      locationByItem: string[],
      locationByVariant: Record<string, string>,
    ) => {
      setSavingEntryId(entry.id);
      setNotice(null);
      try {
        const values = entryToForm(entry);
        const formPayload = formToPayload(values);
        const payload: PurchasePayload = {
          ...formPayload,
          items: formPayload.items.map((item, index) => ({
            ...item,
            variants: item.variants.map((variant, variantIndex) => {
              const sourceItem = entry.items[index];
              const sourceVariant = sourceItem?.variants?.[variantIndex];
              const hasVariants = Boolean(sourceItem?.variants?.length);
              const binLocationId = hasVariants && sourceVariant
                ? hasVariantDetails(sourceVariant)
                  ? locationByVariant[variantLocationKey(index, variantIndex)] ??
                    selectedLocation(sourceVariant.binLocationId ?? sourceItem?.binLocationId)
                  : selectedLocation(sourceVariant.binLocationId ?? sourceItem?.binLocationId)
                : locationByItem[index] ?? "";
              return { ...variant, binLocationId };
            }),
          })),
        };
        await updateEntry(entry.id, payload);
        setNotice({ kind: "ok", text: `Bin locations saved for ${entry.invoiceNumber || "the purchase entry"}.` });
      } catch (requestError) {
        setNotice({ kind: "error", text: getErrorMessage(requestError) });
      } finally {
        setSavingEntryId(null);
      }
    },
    [updateEntry],
  );

  const locations = lookups.binLocations;
  return (
    <main className="mx-auto max-w-[1400px] space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={ui.pageTitle}>Rack management</h1>
          <p className="mt-2 text-base text-slate-500">
            Assign bin locations to items in pending purchase entries.
          </p>
        </div>
        <button
          type="button"
          className={`${ui.btn} h-11 px-4 text-sm`}
          onClick={() => void loadAll(contextKey, true)}
          disabled={loading}
        >
          <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </header>

      {notice && (
        <div className={notice.kind === "ok" ? ui.noticeOk : ui.noticeError} role={notice.kind === "error" ? "alert" : "status"}>
          {notice.text}
        </div>
      )}
      {error && <div className={ui.noticeError} role="alert">{error}</div>}
      {lookups.error && <div className={ui.noticeError} role="alert">{lookups.error}</div>}

      <section className="flex flex-wrap items-center gap-x-10 gap-y-3 rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm shadow-sm" aria-label="Rack management overview">
        {[
          {
            label: "Pending entries",
            value: pendingEntries.length,
          },
          {
            label: "Allocations needing a bin",
            value: pendingItemCount,
          },
          {
            label: "Free bin locations",
            value: locations.length,
          },
        ].map((stat) => {
          return (
            <div key={stat.label} className="flex items-center gap-2.5">
              <span className="text-base font-bold tabular-nums text-primary">{stat.value}</span>
              <span className="text-slate-500">{stat.label}</span>
            </div>
          );
        })}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">Pending purchase entries</h2>
          </div>
          {pendingEntries.length > 0 ? (
            <span className="text-sm font-medium text-primary">
              {pendingEntries.length} {pendingEntries.length === 1 ? "entry" : "entries"}
            </span>
          ) : null}
        </div>

      {loading && list.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-12 text-center">
          <RefreshCw className="mx-auto size-7 animate-spin text-primary" aria-hidden="true" />
          <p className="mt-3 text-base text-slate-600">Loading purchase entries…</p>
        </div>
      ) : pendingEntries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
          <CheckCircle2 className="mx-auto size-6 text-primary" aria-hidden="true" />
          <h3 className="mt-3 text-base font-semibold text-slate-800">No pending bin assignments</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            There are no pending purchase items waiting for bin locations.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {pendingEntries.map((entry) => (
            <EntryAssignment
              key={`${contextKey}:${entry.id}`}
              entry={entry}
              locations={locations}
              lookups={lookups}
              saving={savingEntryId === entry.id}
              onSave={saveLocations}
            />
          ))}
        </div>
      )}
      </section>
    </main>
  );
}
