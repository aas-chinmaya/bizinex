
export interface InventoryStock {
  id: string;
  productId?: string;
  quantity?: number;
  stock?: number;
  [key: string]: unknown;
}

export interface InventoryProduct {
  id: string;
  tenantId: string;
  itemCode: string;
  barcode: string;
  itemName: string;
  description?: string;
  categoryId: string;
  subCategoryId: string;
  brandId: string;
  inventoryUnitId: string;
  taxId: string;
  hsnCode: string;
  hsnSacId: string | null;
  minimumStock: string;
  maximumStock: string;
  image: string | null;
  imageUrl?: string;
  status: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  inventory: InventoryStock[];

  [key: string]: unknown;
}

export interface InventoryService {
  id: string;
  tenantId: string;
  serviceCode: string;
  serviceName: string;
  categoryId: string;
  subCategoryId: string;
  taxId: string;
  hsnSacId: string | null;
  sacCode: string;
  description?: string;
  serviceCharge: number;
  gstRate: number;
  status: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;

  [key: string]: unknown;
}

export type InventoryItem = InventoryProduct | InventoryService;

export interface InventoryItemsResponse {
  success: boolean;
  message: string;
  data: InventoryItem[];
  count?: {
    products: number;
    services: number;
  };
  pagination?: {
    products: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
    };
    services: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
    };
  };
}

export interface InventoryProductResponse {
  success: boolean;
  message: string;
  data: InventoryProduct;
}

export interface StockAdjustmentPayload {
  productId: string;
  quantity: number;
  reason?: string;
}
