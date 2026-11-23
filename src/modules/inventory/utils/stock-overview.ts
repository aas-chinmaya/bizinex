import type {
  StockOverviewInventoryRow,
  StockOverviewProductDetails,
  StockOverviewProduct,
  StockOverviewStatus,
} from "../types/stock-overview.types";
import {
  getApiRecord,
  getApiRows,
  getApiTotal,
  normalizeInventoryProduct,
} from "./stock-adjustment";

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as UnknownRecord)
    : null;
}

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" || typeof value === "number"
    ? String(value)
    : fallback;
}

function quantity(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function normalizeStockOverviewProduct(
  value: unknown,
): StockOverviewProduct | null {
  const product = asRecord(value);
  const normalized = normalizeInventoryProduct(value);
  if (!product || !normalized) return null;

  const category = asRecord(product.category);
  const brand = asRecord(product.brand);
  const unit = asRecord(product.inventoryUnit);
  const stock = asRecord(product.stock);
  const inventoryRows = Array.isArray(product.inventory)
    ? product.inventory
        .map(asRecord)
        .filter((row): row is UnknownRecord => row !== null)
    : [];

  return {
    id: normalized.id,
    name: normalized.name,
    code: normalized.code,
    barcode: text(product.barcode),
    categoryId: text(category?.id ?? category?._id ?? product.categoryId),
    category: text(category?.categoryName ?? product.categoryName),
    brandId: text(brand?.id ?? brand?._id ?? product.brandId),
    brand: text(brand?.brandName ?? product.brandName),
    inventoryId: text(inventoryRows[0]?.id),
    unit: text(
      product.unitName ?? unit?.shortName ?? unit?.unitName,
      normalized.unit,
    ),
    image: text(product.image),
    imageUrl: text(product.imageUrl),
    currentStock:
      normalized.currentQuantity ?? quantity(stock?.quantity),
    minimumStock: quantity(product.minimumStock),
  };
}

export function normalizeStockOverviewPage(
  response: unknown,
): { products: StockOverviewProduct[]; total: number } {
  const products = getApiRows(response, ["products"])
    .map(normalizeStockOverviewProduct)
    .filter((product): product is StockOverviewProduct => product !== null);

  return {
    products,
    total: getApiTotal(response, products.length),
  };
}

export function getStockOverviewStatus(
  product: StockOverviewProduct,
): StockOverviewStatus {
  if (product.currentStock === null) return "unknown";
  if (product.currentStock === 0) return "out-of-stock";
  if (
    product.minimumStock !== null &&
    product.currentStock <= product.minimumStock
  ) {
    return "low-stock";
  }
  return "in-stock";
}

export function normalizeStockOverviewProductDetails(
  response: unknown,
  inventoryId: string,
): StockOverviewProductDetails | null {
  const payload = asRecord(getApiRecord(response));
  if (!payload) return null;

  const product = asRecord(payload.product) ?? payload;
  const category = asRecord(product.category);
  const subCategory = asRecord(product.subCategory);
  const brand = asRecord(product.brand);
  const unit = asRecord(product.inventoryUnit);
  const payloadInventory = asRecord(payload.inventory);
  const productInventoryRows = Array.isArray(product.inventory)
    ? product.inventory
        .map(asRecord)
        .filter((row): row is UnknownRecord => row !== null)
    : [];
  const candidates = [
    ...(text(payload.id, "") === inventoryId ? [payload] : []),
    ...(payloadInventory ? [payloadInventory] : []),
    ...productInventoryRows,
  ];
  const selectedInventory = candidates.find(
    (row) => text(row.id, "") === inventoryId,
  );

  if (!selectedInventory) return null;

  const inventory: StockOverviewInventoryRow[] = [
    {
      id: text(selectedInventory.id, ""),
      tenantId: text(selectedInventory.tenantId),
      branchId: text(selectedInventory.branchId),
      productId: text(selectedInventory.productId),
      variantId: text(selectedInventory.variantId),
      quantity: text(selectedInventory.quantity),
      availableQuantity: text(selectedInventory.availableQuantity),
      reservedQuantity: text(selectedInventory.reservedQuantity),
      damagedQuantity: text(selectedInventory.damagedQuantity),
      blockedQuantity: text(selectedInventory.blockedQuantity),
      averagePurchaseRate: text(selectedInventory.averagePurchaseRate),
      lastPurchaseRate: text(selectedInventory.lastPurchaseRate),
      createdAt: text(selectedInventory.createdAt),
      updatedAt: text(selectedInventory.updatedAt),
    },
  ];
  const id = text(product.id ?? product._id, "");
  const name = text(product.itemName ?? product.productName ?? product.name, "");

  if (!id || !name) return null;

  return {
    id,
    tenantId: text(product.tenantId),
    name,
    code: text(product.itemCode ?? product.productCode ?? product.sku),
    barcode: text(product.barcode),
    hsnCode: text(product.hsnCode),
    description: text(product.description),
    category: text(category?.categoryName ?? product.categoryName),
    subCategory: text(subCategory?.subCategoryName ?? product.subCategoryName),
    brand: text(brand?.brandName ?? product.brandName),
    unit: text(unit?.unitName ?? unit?.shortName ?? product.unitName),
    minimumStock: text(product.minimumStock),
    maximumStock: text(product.maximumStock),
    imageUrl: text(product.imageUrl, ""),
    status:
      typeof product.status === "boolean"
        ? product.status
          ? "Active"
          : "Inactive"
        : text(product.status),
    inventory,
  };
}
