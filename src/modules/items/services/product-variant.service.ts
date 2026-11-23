import { productVariantApi } from "../api/product-variant.api";
import { productservice } from "./product.service";
import { variantTypeservice } from "./variant-type.service";
import { variantValueservice } from "./variant-value.service";
import type {
  CreateProductVariantPayload,
  ProductVariantProductOption,
  ProductVariantRecord,
  ProductVariantTypeOption,
  ProductVariantValueOption,
} from "../types";

const PAGE_SIZE = 100;
const MAX_PAGES = 100;

type UnknownRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is UnknownRecord =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const getPageData = (response: unknown) => {
  const root = isRecord(response) && isRecord(response.data)
    ? response.data
    : isRecord(response)
      ? response
      : {};
  const body = isRecord(root.data) ? root.data : root;
  let records: unknown[] = [];
  if (Array.isArray(body.data)) records = body.data;
  else if (Array.isArray(body.items)) records = body.items;
  else if (Array.isArray(body.results)) records = body.results;
  else if (Array.isArray(body.variants)) records = [body];
  else if (Array.isArray(root.data)) records = root.data;
  const pagination = isRecord(body.pagination)
    ? body.pagination
    : isRecord(root.pagination)
      ? root.pagination
      : body;
  const totalPages = Number(pagination.totalPages ?? 1);

  return {
    records,
    totalPages: Number.isFinite(totalPages) && totalPages > 0 ? totalPages : 1,
  };
};

const fetchAllPages = async <T>(
  fetchPage: (page: number, limit: number) => Promise<unknown>,
  normalize: (record: unknown) => T | null,
): Promise<T[]> => {
  const records: T[] = [];

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const result = getPageData(await fetchPage(page, PAGE_SIZE));
    records.push(
      ...result.records
        .map(normalize)
        .filter((record): record is T => record !== null),
    );
    if (page === MAX_PAGES && page < result.totalPages) {
      throw new Error(
        `Could not load all options because the source contains more than ${MAX_PAGES * PAGE_SIZE} records.`,
      );
    }
    if (page >= result.totalPages || result.records.length === 0) break;
  }

  return records;
};

const normalizeProduct = (
  record: unknown,
): ProductVariantProductOption | null => {
  if (!isRecord(record)) return null;
  const id = record.id ?? record._id ?? record.productId ?? record.itemId;
  if (id === undefined || id === null) return null;
  return {
    id: String(id),
    itemName: String(record.itemName ?? record.name ?? ""),
    itemCode: String(record.itemCode ?? record.sku ?? ""),
    subCategoryId: String(
      record.subCategoryId ??
        record.subcategoryId ??
        (isRecord(record.subCategory) ? record.subCategory.id : "") ??
        "",
    ),
  };
};

const normalizeVariantType = (
  record: unknown,
): ProductVariantTypeOption | null => {
  if (!isRecord(record) || record.id === undefined || record.id === null) {
    return null;
  }
  return {
    id: String(record.id),
    variantTypeName: String(record.variantTypeName ?? record.name ?? ""),
    subCategoryId: String(
      record.subCategoryId ??
        record.subcategoryId ??
        (isRecord(record.subCategory) ? record.subCategory.id : "") ??
        "",
    ),
  };
};

const normalizeVariantValue = (
  record: unknown,
): ProductVariantValueOption | null => {
  if (!isRecord(record) || record.id === undefined || record.id === null) {
    return null;
  }
  return {
    id: String(record.id),
    variantTypeId: String(
      record.variantTypeId ??
        (isRecord(record.variantType) ? record.variantType.id : "") ??
        "",
    ),
    value: String(record.value ?? record.name ?? ""),
    displayOrder: Number(record.displayOrder ?? 0),
  };
};

const normalizeProductVariant = (
  record: unknown,
): ProductVariantRecord | null => {
  if (!isRecord(record)) return null;
  const nestedVariant = isRecord(record.productVariant)
    ? record.productVariant
    : isRecord(record.variant)
      ? record.variant
      : {};
  const product = isRecord(record.product) ? record.product : {};
  const id = [
    record.productVariantId,
    record.variantId,
    record.productVariantCombinationId,
    record.variantCombinationId,
    record.combinationId,
    nestedVariant.productVariantId,
    nestedVariant.variantId,
    nestedVariant.productVariantCombinationId,
    nestedVariant.variantCombinationId,
    nestedVariant.combinationId,
    nestedVariant.id,
    typeof record.productVariant === "string" ||
      typeof record.productVariant === "number"
      ? record.productVariant
      : undefined,
    typeof record.variant === "string" || typeof record.variant === "number"
      ? record.variant
      : undefined,
    record.id,
    record._id,
  ].find(
    (candidate) =>
      (typeof candidate === "string" || typeof candidate === "number") &&
      String(candidate).trim() !== "",
  );
  if (id === undefined) return null;
  const rawAttributes = Array.isArray(record.variantAttributes)
    ? record.variantAttributes
    : Array.isArray(record.variants)
      ? record.variants
      : Array.isArray(record.attributes)
        ? record.attributes
        : Array.isArray(nestedVariant.variantAttributes)
          ? nestedVariant.variantAttributes
          : Array.isArray(nestedVariant.attributes)
            ? nestedVariant.attributes
            : [record];

  return {
    id: String(id).trim(),
    productName: String(
      record.productName ??
        nestedVariant.productName ??
        product.itemName ??
        product.name ??
        "",
    ),
    sku: String(record.sku ?? nestedVariant.sku ?? record.productCode ?? ""),
    barcode: String(
      record.barcode ??
        nestedVariant.barcode ??
        record.barcodeNumber ??
        "",
    ),
    attributes: rawAttributes
      .filter(isRecord)
      .map((variant) => {
        const type = isRecord(variant.variantType)
          ? variant.variantType
          : {};
        const value = isRecord(variant.variantValue)
          ? variant.variantValue
          : {};
        const attribute = isRecord(variant.attribute)
          ? variant.attribute
          : {};
        const attributeValue = isRecord(variant.attributeValue)
          ? variant.attributeValue
          : {};
        return {
          id: String(
            variant.id ??
              variant.variantAttributeId ??
              variant.attributeId ??
              variant.variantTypeId ??
              "",
          ),
          attributeId: String(
            variant.attributeId ??
              attribute.id ??
              variant.variantTypeId ??
              "",
          ),
          attributeValueId: String(
            variant.attributeValueId ??
              attributeValue.id ??
              variant.variantValueId ??
              "",
          ),
          name: String(
            variant.attributeName ??
              variant.variantTypeName ??
              variant.name ??
              attribute.name ??
              type.variantTypeName ??
              type.name ??
              "",
          ),
          value: String(
            variant.attributeValueName ??
              variant.variantValueName ??
              attributeValue.value ??
              value.value ??
              variant.value ??
              "",
          ),
        };
      }),
  };
};

export const productVariantService = {
  async getByProduct(
    productId: string,
    selectedProduct?: ProductVariantProductOption,
  ) {
    const response = await productVariantApi.getByProduct(productId);
    const records = getPageData(response).records;
    return records
      .map((record) => {
        const normalized = normalizeProductVariant(record);
        if (!normalized || !selectedProduct) return normalized;
        return {
          ...normalized,
          productName: normalized.productName || selectedProduct.itemName,
        };
      })
      .filter((record): record is ProductVariantRecord => record !== null);
  },

  async getProducts() {
    return fetchAllPages(
      (page, limit) => productservice.getProducts(page, limit),
      normalizeProduct,
    );
  },

  async getVariantTypes() {
    return fetchAllPages(
      (page, limit) =>
        variantTypeservice.getVariantTypes({
          page,
          limit,
          // status: "active",
        }),
      normalizeVariantType,
    );
  },

  async getVariantValues() {
    return fetchAllPages(
      (page, limit) =>
        variantValueservice.getVariantValues({
          page,
          limit,
          // status: "active",
        }),
      normalizeVariantValue,
    );
  },

  create(productId: string, data: CreateProductVariantPayload) {
    return productVariantApi.create(productId, data);
  },

  update(productId: string, data: CreateProductVariantPayload) {
    return productVariantApi.update(productId, data);
  },

  delete(productId: string, variantId: string) {
    return productVariantApi.delete(productId, variantId);
  },
};