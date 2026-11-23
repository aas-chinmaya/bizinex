"use client";

import { useCallback, useEffect, useMemo } from "react";
import { brandApi } from "@/modules/items/api/brand.api";
import { categoryApi } from "@/modules/items/api/category.api";
import { subCategoryApi } from "@/modules/items/api/sub-category.api";
import { variantTypeApi } from "@/modules/items/api/variant-type.api";
import { variantValueApi } from "@/modules/items/api/variant-value.api";
import { productservice } from "@/modules/items/services/product.service";
import { unitservice } from "@/modules/items/services/unit.service";
import { vendorApi } from "@/modules/vendor/api/vendor.api";
import {
  fetchBusinesses,
  selectBusinessRecords,
  selectBusinessStatus,
} from "@/modules/business/store/businessSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { loadPurchaseLookupCache } from "../store/purchaseLookupSlice";
import type { PurchaseLookupOption } from "../store/purchaseLookupSlice";
import { purchaseApi } from "../api/purchase.api";
import type { PurchaseFormValues } from "../types/purchase.types";

export type LookupOption = PurchaseLookupOption;

export interface PurchaseLookups {
  vendors: LookupOption[];
  products: LookupOption[];
  units: LookupOption[];
  categories: LookupOption[];
  subcategories: LookupOption[];
  brands: LookupOption[];
  variantTypes: LookupOption[];
  variantValues: LookupOption[];
  binLocations: LookupOption[];
  branches: LookupOption[];
  tenants: LookupOption[];
  lookupLabel: (options: LookupOption[], value: unknown) => string | undefined;
  vendorLabel: (value: unknown) => string | undefined;
  branchLabel: (value: unknown) => string | undefined;
  tenantLabel: (value: unknown) => string | undefined;
  loading: boolean;
  error: string | null;
  resolveImportedValues: (values: PurchaseFormValues) => PurchaseFormValues;
}

type LookupKey =
  | "vendors"
  | "products"
  | "units"
  | "categories"
  | "subcategories"
  | "brands"
  | "variantTypes"
  | "variantValues"
  | "binLocations";

type LookupResult = Pick<PurchaseLookups, LookupKey>;
type DataRecord = Record<string, unknown>;

const EMPTY_LOOKUPS: LookupResult = {
  vendors: [],
  products: [],
  units: [],
  categories: [],
  subcategories: [],
  brands: [],
  variantTypes: [],
  variantValues: [],
  binLocations: [],
};

const asRecord = (value: unknown): DataRecord | null =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as DataRecord)
    : null;

const lookupRows = (response: unknown): DataRecord[] => {
  let value: unknown = response;
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(value)) {
      return value.filter((row): row is DataRecord => Boolean(asRecord(row)));
    }
    const record = asRecord(value);
    if (!record) break;
    value =
      record.data ??
      record.items ??
      record.rows ??
      record.records ??
      record.results;
  }
  throw new Error("The lookup API returned an unexpected response.");
};

const lookupPagination = (response: unknown): DataRecord | null => {
  let value: unknown = response;
  for (let depth = 0; depth < 5; depth += 1) {
    const record = asRecord(value);
    if (!record) return null;
    const pagination = asRecord(record.pagination);
    if (pagination) return pagination;
    if (record.totalPages !== undefined) return record;
    value = record.data ?? record.items ?? record.rows ?? record.records ?? record.results;
  }
  return null;
};

const loadAllLookupPages = async (
  loadPage: (page: number, limit: number) => Promise<unknown>,
) => {
  const pageSize = 100;
  const firstResponse = await loadPage(1, pageSize);
  const firstPageRows = lookupRows(firstResponse);
  const pagination = lookupPagination(firstResponse);
  const totalPagesValue = pagination?.totalPages;
  const totalPages =
    typeof totalPagesValue === "number"
      ? totalPagesValue
      : typeof totalPagesValue === "string"
        ? Number(totalPagesValue)
        : NaN;

  if (!Number.isInteger(totalPages) || totalPages < 1) {
    if (firstPageRows.length < pageSize) return firstResponse;
    throw new Error("Vendor API pagination metadata is missing; not all vendors could be loaded.");
  }

  if (totalPages === 1) return firstResponse;

  const remainingPages = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, index) =>
      loadPage(index + 2, pageSize),
    ),
  );
  const allRows = [
    ...firstPageRows,
    ...remainingPages.flatMap(lookupRows),
  ];

  return { data: allRows };
};

const text = (record: DataRecord, ...keys: string[]): string => {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" || typeof value === "number") {
      const result = String(value).trim();
      if (result) return result;
    }
  }
  return "";
};

const firstVariantAttribute = (value: string | undefined): DataRecord | null => {
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? asRecord(parsed[0]) : null;
  } catch {
    return null;
  }
};

const makeOptions = (
  rows: DataRecord[],
  idKeys: string[],
  labelKeys: string[],
  parentKeys: string[] = [],
): LookupOption[] =>
  rows
    .map((row) => {
      const value = text(row, ...idKeys);
      const label = text(row, ...labelKeys);
      const parentId = text(row, ...parentKeys);
      return value && label ? { value, label, ...(parentId ? { parentId } : {}) } : null;
    })
    .filter((option): option is LookupOption => option !== null);

const errorText = (error: unknown) =>
  error instanceof Error ? error.message : "Request failed.";

const matchOption = (options: LookupOption[], value: string) => {
  const normalized = value.trim().toLocaleLowerCase();
  return options.find(
    (option) =>
      option.value.toLocaleLowerCase() === normalized ||
      option.label.toLocaleLowerCase() === normalized,
  );
};

const normalizeSelection = (options: LookupOption[], value: string) =>
  matchOption(options, value)?.value ?? value;

const resolvedLabel = (options: LookupOption[], value: unknown) => {
  const normalized = String(value ?? "").trim().toLocaleLowerCase();
  if (!normalized) return undefined;
  return options.find(
    (option) =>
      option.value.toLocaleLowerCase() === normalized ||
      option.label.toLocaleLowerCase() === normalized,
  )?.label;
};

const cacheKeyForLookup = (
  key: LookupKey,
  userId: string,
  tenantId: string,
  role: string,
  branchId: string,
) =>
  key === "vendors"
    ? `vendors:${userId}:${tenantId}:${role}`
    : key === "binLocations"
      ? `bins:${userId}:${tenantId}:${branchId || "default"}`
      : `catalog:${userId}:${tenantId}:${role}:${key}`;

export function usePurchaseLookups(): PurchaseLookups {
  const dispatch = useAppDispatch();
  const businesses = useAppSelector(selectBusinessRecords);
  const businessStatus = useAppSelector(selectBusinessStatus);
  const user = useAppSelector((state) => state.auth.user);
  const selectedTenantId =
    String(user?.selectedTenantId ?? "").trim() ||
    String(user?.tenantId ?? "").trim() ||
    String(businesses[0]?.tenantId ?? "");
  const business =
    businesses.find((record) => String(record.tenantId ?? "") === selectedTenantId) ??
    businesses[0];
  const businessTenantId = String(business?.tenantId ?? "");
  const selectedBranchId = String(user?.selectedBranchId ?? "").trim();
  const roleKey = String(user?.role ?? "").trim().toUpperCase();
  const cacheEntries = useAppSelector((state) => state.purchaseLookup.entries);
  const cacheKeys = (Object.keys(EMPTY_LOOKUPS) as LookupKey[]).map((key) =>
    cacheKeyForLookup(key, String(user?.id ?? ""), businessTenantId, roleKey, selectedBranchId),
  );
  const lookups = useMemo(() => {
    const result: LookupResult = { ...EMPTY_LOOKUPS };
    (Object.keys(EMPTY_LOOKUPS) as LookupKey[]).forEach((key) => {
      const cacheKey = cacheKeyForLookup(
        key,
        String(user?.id ?? ""),
        businessTenantId,
        roleKey,
        selectedBranchId,
      );
      result[key] = cacheEntries[cacheKey]?.value[key] ?? [];
    });
    return result;
  }, [cacheEntries, businessTenantId, roleKey, selectedBranchId, user?.id]);
  const loading = !businessTenantId || cacheKeys.some(
    (key) => !cacheEntries[key] || cacheEntries[key].status === "loading",
  );
  const failedLookups = (Object.keys(EMPTY_LOOKUPS) as LookupKey[])
    .map((key) => {
      const cacheKey = cacheKeyForLookup(
        key,
        String(user?.id ?? ""),
        businessTenantId,
        roleKey,
        selectedBranchId,
      );
      const entry = cacheEntries[cacheKey];
      return entry?.status === "failed" ? `${key}: ${entry.error ?? "Request failed."}` : null;
    })
    .filter((message): message is string => message !== null);
  const error = failedLookups.length
    ? `Some purchase choices could not be loaded (${failedLookups.join("; ")}).`
    : null;

  useEffect(() => {
    if (businesses.length === 0 && businessStatus === "idle") {
      void dispatch(fetchBusinesses());
    }
  }, [businessStatus, businesses.length, dispatch]);

  const tenants = useMemo(
    () =>
      businesses
        .map((record) => {
          const value = String(record.tenantId ?? record.id ?? "");
          const label = String(
            record.displayName ?? record.legalName ?? record.tradeName ?? ""
          ).trim();
          return value && label ? { value, label } : null;
        })
        .filter((option): option is LookupOption => option !== null),
    [businesses],
  );
  const branches = useMemo(
    () =>
      businesses.flatMap((record) =>
        (record.branches ?? [])
          .map((branch) => {
            const value = String(branch.id ?? "");
            const label = String(branch.branchName ?? "").trim();
            const parentId = String(record.tenantId ?? record.id ?? "");
            return value && label
              ? { value, label, ...(parentId ? { parentId } : {}) }
              : null;
          })
          .filter((option): option is LookupOption => option !== null),
      ),
    [businesses],
  );

  useEffect(() => {
    if (!businessTenantId) return;

    const requests: {
      key: LookupKey;
      load: () => Promise<unknown>;
      options: (response: unknown) => LookupOption[];
    }[] = [
      {
        key: "products",
        load: () =>
          loadAllLookupPages((page, limit) =>
            productservice.getProducts(page, limit),
          ),
        options: (response) =>
          makeOptions(
            lookupRows(response),
            ["id", "productId", "itemId"],
            ["itemName", "productName", "name"],
          ),
      },
      {
        key: "units",
        load: () => unitservice.getUnits({ page: 1, limit: 100, status: "all" }),
        options: (response) =>
          makeOptions(
            lookupRows(response),
            ["id", "unitId"],
            ["unitName", "name"],
          ),
      },
      {
        key: "vendors",
        load: () =>
          loadAllLookupPages((page, limit) =>
            vendorApi.getAll({
              page,
              limit,
              role: user?.role,
              tenantId: businessTenantId,
            }),
          ),
        options: (response) => {
          const rows = lookupRows(response);
          const tenantId = businessTenantId;
          const scopedRows = rows.filter((row) => {
            const vendorTenantId = text(row, "tenantId");
            if (tenantId && vendorTenantId && vendorTenantId !== tenantId) return false;
            return true;
          });
          const vendorOptions = makeOptions(
            scopedRows,
            ["id", "vendorId"],
            ["vendorName", "displayName", "name"],
          );
          if (process.env.NODE_ENV !== "production") {
            console.groupCollapsed("[Purchase vendor lookup] Response processing");
            console.log("Request scope", {
              selectedTenantId,
              resolvedBusinessTenantId: tenantId,
              role: user?.role,
            });
            console.log("Raw API response", response);
            console.table(
              rows.map((row) => ({
                id: text(row, "id", "vendorId"),
                name: text(row, "vendorName", "displayName", "name"),
                tenantId: text(row, "tenantId"),
              })),
            );
            console.log("Vendor counts", {
              received: rows.length,
              matchingBusiness: scopedRows.length,
              usableDropdownOptions: vendorOptions.length,
            });
            console.table(vendorOptions);
            console.groupEnd();
          }
          return vendorOptions;
        },
      },
      {
        key: "categories",
        load: () => categoryApi.getAll({ page: 1, limit: 100, status: "all" }),
        options: (response) =>
          makeOptions(lookupRows(response), ["id", "categoryId"], ["categoryName", "name"]),
      },
      {
        key: "subcategories",
        load: () => subCategoryApi.getAll({ page: 1, limit: 100, status: "all" }),
        options: (response) =>
          makeOptions(
            lookupRows(response),
            ["id", "subCategoryId"],
            ["subCategoryName", "subcategoryName", "name"],
            ["categoryId"],
          ),
      },
      {
        key: "brands",
        load: () => brandApi.getAll({ page: 1, limit: 100, status: "all" }),
        options: (response) =>
          makeOptions(lookupRows(response), ["id", "brandId"], ["brandName", "name"]),
      },
      {
        key: "variantTypes",
        load: async () => {
          const response = await loadAllLookupPages((page, limit) =>
            variantTypeApi.getAll({ page, limit, status: "all" }),
          );
          if (process.env.NODE_ENV !== "production") {
            console.debug("[Purchase variant type lookup]", {
              selectedTenantId,
              count: lookupRows(response).length,
              response,
            });
          }
          return response;
        },
        options: (response) =>
          makeOptions(
            lookupRows(response),
            ["id", "variantTypeId"],
            ["variantTypeName", "name"],
            ["subCategoryId", "subcategoryId"],
          ),
      },
      {
        key: "variantValues",
        load: async () => {
          const response = await loadAllLookupPages((page, limit) =>
            variantValueApi.getAll({ page, limit, status: "all" }),
          );
          if (process.env.NODE_ENV !== "production") {
            console.debug("[Purchase variant value lookup]", {
              selectedTenantId,
              count: lookupRows(response).length,
              response,
            });
          }
          return response;
        },
        options: (response) =>
          makeOptions(
            lookupRows(response),
            ["id", "variantValueId"],
            ["value", "variantValue", "name"],
            ["variantTypeId"],
          ),
      },
      {
        key: "binLocations",
        load: () => purchaseApi.getFreeLocations(),
        options: (response) => {
          const locations = lookupRows(response);
          return makeOptions(locations, ["id"], ["binLocationId"]).map((option) => {
            const location = locations.find((row) => text(row, "id") === option.value);
            const locationType = location ? text(location, "locationType") : "";
            return {
              ...option,
              label: locationType ? `${option.label} (${locationType})` : option.label,
            };
          });
        },
      },
    ];

    requests.forEach(({ key, load, options }) => {
      const cacheKey = cacheKeyForLookup(
        key,
        String(user?.id ?? ""),
        businessTenantId,
        roleKey,
        selectedBranchId,
      );
      void dispatch(loadPurchaseLookupCache(
        cacheKey,
        async () => {
          try {
            return { [key]: options(await load()) };
          } catch (requestError) {
            if (process.env.NODE_ENV !== "production") {
              console.error(`[Purchase ${key} lookup] Failed to load or process data`, {
                selectedTenantId,
                requestError,
              });
            }
            throw requestError;
          }
        },
        errorText,
      ));
    });
  }, [
    businessTenantId,
    dispatch,
    roleKey,
    selectedBranchId,
    selectedTenantId,
    user?.id,
    user?.role,
  ]);

  const resolveImportedValues = useCallback(
    (values: PurchaseFormValues): PurchaseFormValues => ({
      header: {
        ...values.header,
        vendorId: normalizeSelection(lookups.vendors, values.header.vendorId ?? ""),
      },
      items: values.items.map((row) => {
        const productId = normalizeSelection(lookups.products, row.productId ?? "");
        const category = normalizeSelection(lookups.categories, row.category ?? "");
        const subcategories = lookups.subcategories.filter(
          (option) => !option.parentId || option.parentId === category,
        );
        const subcategory = normalizeSelection(subcategories, row.subcategory ?? "");
        const attribute = firstVariantAttribute(row.variantAttributes);
        const variantTypes = lookups.variantTypes.filter(
          (option) => !option.parentId || !subcategory || option.parentId === subcategory,
        );
        const variantTypeInput =
          row.variantType ||
          text(attribute ?? {}, "attributeId", "variantTypeId", "name", "attributeName", "variantTypeName");
        const variantType = normalizeSelection(variantTypes, variantTypeInput);
        const variantValues = lookups.variantValues.filter(
          (option) => !option.parentId || option.parentId === variantType,
        );
        const variantValueInput =
          row.variantValue ||
          text(
            attribute ?? {},
            "attributeValueId",
            "variantValueId",
            "value",
            "attributeValueName",
            "variantValueName",
          );
        const variantValue = normalizeSelection(variantValues, variantValueInput);
        return {
          ...row,
          productId,
          category,
          subcategory,
          brand: normalizeSelection(lookups.brands, row.brand ?? ""),
          variantType,
          variantValue,
          unitId: normalizeSelection(lookups.units, row.unitId ?? ""),
          binLocationId: normalizeSelection(lookups.binLocations, row.binLocationId ?? ""),
          variantId: row.variantId || matchOption(variantValues, variantValueInput)?.value || "",
        };
      }),
    }),
    [lookups],
  );

  return {
    ...lookups,
    branches,
    tenants,
    lookupLabel: resolvedLabel,
    vendorLabel: (value) => resolvedLabel(lookups.vendors, value),
    branchLabel: (value) => resolvedLabel(branches, value),
    tenantLabel: (value) => resolvedLabel(tenants, value),
    loading,
    error,
    resolveImportedValues,
  };
}