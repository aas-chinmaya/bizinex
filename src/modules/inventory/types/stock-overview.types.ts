export type StockOverviewStatus =
  | "in-stock"
  | "low-stock"
  | "out-of-stock"
  | "unknown";

export interface StockOverviewProduct {
  id: string;
  name: string;
  image: string;
  code: string;
  barcode: string;
  categoryId: string;
  category: string;
  brandId: string;
  brand: string;
  inventoryId: string;
  unit: string;
  imageUrl: string;
  currentStock: number | null;
  minimumStock: number | null;
}

export interface StockOverviewInventoryRow {
  id: string;
  tenantId: string;
  branchId: string;
  productId: string;
  variantId: string;
  quantity: string;
  availableQuantity: string;
  reservedQuantity: string;
  damagedQuantity: string;
  blockedQuantity: string;
  averagePurchaseRate: string;
  lastPurchaseRate: string;
  createdAt: string;
  updatedAt: string;
}

export interface StockOverviewProductDetails {
  id: string;
  tenantId: string;
  name: string;
  code: string;
  barcode: string;
  hsnCode: string;
  description: string;
  category: string;
  subCategory: string;
  brand: string;
  unit: string;
  minimumStock: string;
  maximumStock: string;
  imageUrl: string;
  status: string;
  inventory: StockOverviewInventoryRow[];
}

export interface StockOverviewFilters {
  category?: string;
  brand?: string;
  status?: string;
}

export interface StockOverviewFilterValues {
  category: string;
  brand: string;
  status: string;
}

export interface StockOverviewFilterOption {
  label: string;
  value: string;
}

export interface StockOverviewQuery {
  page: number;
  limit: number;
  search: string;
  filters: StockOverviewFilters;
}

export interface StockOverviewPage {
  products: StockOverviewProduct[];
  total: number;
}
