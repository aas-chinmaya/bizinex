 

 
export type StockAdjustmentType =
  | "STOCK_ADJUSTMENT_IN"
  | "STOCK_ADJUSTMENT_OUT";

export interface InventoryProductOption {
  id: string;
  name: string;
  code: string;
  unit: string;
  currentQuantity: number | null;
}

export interface StockAdjustmentRecord {
  id: string;
  tenantId: string;
  branchId: string;
  productId: string;
  productName: string;
  productCode: string;
  productImageUrl?: string | null;
  barcode: string;
  categoryName: string;
  brandName: string;
  unitName: string;
  transactionType: StockAdjustmentType;
  referenceType: string;
  referenceId: string;
  referenceNumber: string;
  quantity: number;
  previousQuantity: number | null;
  newQuantity: number | null;
  unitCost: number | null;
  totalCost: number | null;
  batchId: string;
  binLocationId: string;
  remarks: string;
  reason: string;
  createdBy: string;
  createdAt: string;
}

export interface CreateStockAdjustmentPayload {
  productId: string;
  transactionType: StockAdjustmentType;
  quantity: number;
  reason: string;
}
