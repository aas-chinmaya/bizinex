import type {
  InventoryProductOption,
  StockAdjustmentRecord,
  StockAdjustmentType,
} from "../types/stock-adjustment.types";

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as UnknownRecord)
    : null;
}

function text(value: unknown, fallback = "") {
  return typeof value === "string" || typeof value === "number"
    ? String(value)
    : fallback;
}

function numberOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function getApiRows(
  response: unknown,
  collectionNames: string[],
): unknown[] {
  const root = asRecord(response);
  const body = asRecord(root?.data) ?? root;
  const payload = asRecord(body?.data) ?? body;

  if (Array.isArray(body?.data)) return body.data;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.results)) return payload.results;

  for (const collectionName of [...collectionNames, "records", "rows"]) {
    if (Array.isArray(payload?.[collectionName])) {
      return payload[collectionName] as unknown[];
    }
  }

  return [];
}

export function getApiRecord(response: unknown): unknown {
  const root = asRecord(response);
  const body = asRecord(root?.data) ?? root;
  const payload = asRecord(body?.data);

  return payload ?? body;
}

export function getApiTotal(response: unknown, fallback: number): number {
  const root = asRecord(response);
  const body = asRecord(root?.data) ?? root;
  const pagination = asRecord(body?.pagination);
  const total = numberOrNull(pagination?.total);

  return total !== null && total >= 0 ? total : fallback;
}

export function normalizeInventoryProduct(
  value: unknown,
): InventoryProductOption | null {
  const product = asRecord(value);
  if (!product) return null;

  const id = text(product.id ?? product._id ?? product.productId ?? product.itemId);
  const name = text(product.itemName ?? product.productName ?? product.name);
  if (!id || !name) return null;

  const inventoryUnit = asRecord(product.inventoryUnit);
  const stock = asRecord(product.stock);
  const inventoryRows = Array.isArray(product.inventory)
    ? product.inventory
        .map(asRecord)
        .filter((row): row is UnknownRecord => row !== null)
    : [];
  const inventoryQuantities = inventoryRows
    .map((row) => numberOrNull(row.availableQuantity ?? row.quantity))
    .filter((quantity): quantity is number => quantity !== null);
  const inventoryCurrentQuantity = inventoryQuantities.length
    ? inventoryQuantities.reduce((total, quantity) => total + quantity, 0)
    : null;
  const currentQuantity =
    numberOrNull(
      product.currentQuantity ??
        product.currentStock ??
        product.availableQuantity ??
        product.stockQuantity ??
        product.quantity ??
        product.stock,
    ) ?? numberOrNull(stock?.quantity);
  const resolvedCurrentQuantity =
    currentQuantity ?? inventoryCurrentQuantity;

  return {
    id,
    name,
    code: text(product.itemCode ?? product.productCode ?? product.sku, id),
    unit: text(
      product.unitName ?? inventoryUnit?.shortName ?? inventoryUnit?.unitName,
      "units",
    ),
    currentQuantity: resolvedCurrentQuantity,
  };
}

export function normalizeStockAdjustment(
  value: unknown,
): StockAdjustmentRecord | null {
  const adjustment = asRecord(value);
  if (!adjustment) return null;

  const product = asRecord(adjustment.product);
  const category = asRecord(product?.category);
  const brand = asRecord(product?.brand);
  const inventoryUnit = asRecord(product?.inventoryUnit);
  const productId = text(
    adjustment.productId ?? product?.id ?? product?._id,
  );
  const productName = text(
    adjustment.productName ?? product?.itemName ?? product?.productName ?? product?.name,
  );
  const rawType = text(
    adjustment.transactionType ?? adjustment.adjustmentType ?? adjustment.type,
  ).toUpperCase();
  const transactionType: StockAdjustmentType | null =
    rawType === "STOCK_ADJUSTMENT_IN" || rawType === "INCREASE" || rawType === "STOCK_IN" || rawType === "ADD"
      ? "STOCK_ADJUSTMENT_IN"
      : rawType === "STOCK_ADJUSTMENT_OUT" || rawType === "DECREASE" || rawType === "STOCK_OUT" || rawType === "REMOVE"
        ? "STOCK_ADJUSTMENT_OUT"
        : null;
  const quantity = numberOrNull(
    adjustment.quantity ?? adjustment.adjustmentQuantity,
  );
  const id = text(adjustment.id ?? adjustment._id);

  if (!id || !transactionType || quantity === null) return null;

  return {
    id,
    tenantId: text(adjustment.tenantId),
    branchId: text(adjustment.branchId),
    productId,
    productName,
    productCode: text(
      adjustment.productCode ?? product?.itemCode ?? product?.code,
    ),
    productImageUrl: text(product?.imageUrl) || null,
    barcode: text(product?.barcode),
    categoryName: text(category?.categoryName),
    brandName: text(brand?.brandName),
    unitName: text(inventoryUnit?.unitName ?? inventoryUnit?.shortName),
    transactionType,
    referenceType: text(adjustment.referenceType),
    referenceId: text(adjustment.referenceId),
    referenceNumber: text(adjustment.referenceNumber),
    quantity,
    previousQuantity: numberOrNull(adjustment.previousQuantity),
    newQuantity: numberOrNull(adjustment.newQuantity),
    unitCost: numberOrNull(adjustment.unitCost),
    totalCost: numberOrNull(adjustment.totalCost),
    batchId: text(adjustment.batchId),
    binLocationId: text(adjustment.binLocationId),
    remarks: text(adjustment.remarks),
    reason: text(adjustment.reason),
    createdBy: text(adjustment.createdBy),
    createdAt: text(
      adjustment.createdAt ??
        adjustment.transactionDate ??
        adjustment.adjustmentDate,
    ),
  };
}

export function getErrorMessage(
  error: unknown,
  fallback: string,
): string {
  const errorRecord = asRecord(error);
  const response = asRecord(errorRecord?.response);
  const responseData = asRecord(response?.data);

  return text(responseData?.message ?? errorRecord?.message, fallback);
}
