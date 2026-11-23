/**
 * Stable sales contract for item search/select.
 * Shared layer only. Consumers pick the fields they need.
 * Do not remove or rename existing fields — only add optional ones later.
 */

export type ItemType = "PRODUCT" | "SERVICE";

export interface SelectedItem {
  // Identity
  id: string;
  type: ItemType;
  code: string;
  barcode?: string | null;
  name: string;
  description?: string | null;

  // Pricing
  rate: number;
  unit: string;
  unitId?: string | null;

  // Tax – full breakdown from tax master
  taxId?: string | null;
  taxRate: number;
  cgstRate: number | null;
  sgstRate: number | null;
  igstRate: number | null;
  utgstRate: number | null;
  cessRate: number | null;

  // Classification
  hsnSacCode?: string | null;
  categoryId?: string | null;
  categoryName?: string | null;
  subCategoryId?: string | null;
  subCategoryName?: string | null;
  brandId?: string | null;
  brandName?: string | null;

  // Stock (simple sum from inventory – no branch logic)
  stock?: number | null;
  minStock?: number | null;
  maxStock?: number | null;

    // Inventory (from fifoBatches[] / inventory[])
  batchNumber?: string | null;   // API field: fifoBatches[].batchNo
  batchId?: string | null;
  variantId?: string | null;
  freeQuantity?: number | null;

 
}
