


import type { SelectedItem, ItemType } from "../types/selected-item";
import { resolveInventoryFields } from "./resolve-inventory-fields";
function toNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function toNumberOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function stripHtml(value: unknown): string | null {
  if (value == null) return null;
  const s = String(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return s || null;
}

type Loose = Record<string, unknown>;

function asLoose(v: unknown): Loose {
  return v && typeof v === "object" ? (v as Loose) : {};
}

/**
 * Product sell price: inventory[0].sellingPrice (main), then fallbacks.
 * Service sell price: serviceCharge.
 */
function resolveRate(item: Loose, isService: boolean): number {
  if (isService) {
    return toNumber(item.serviceCharge ?? item.rate ?? item.price);
  }

  // PRODUCT — inventory selling price
  const rows = Array.isArray(item.inventory) ? item.inventory : [];
  if (rows.length > 0) {
    const inv0 = asLoose(rows[0]);
    if (inv0.sellingPrice != null && inv0.sellingPrice !== "") {
      return toNumber(inv0.sellingPrice);
    }
  }

  // fallbacks if API ever sends flat fields
  return toNumber(
    item.sellingPrice ?? item.unitPrice ?? item.rate ?? item.price,
  );
}

/**
 * Maps one backend product/service row → stable SelectedItem.
 * Stock = sum of availableQuantity || quantity.
 */
export function mapApiItemToSelected(apiItem: unknown): SelectedItem {
  const item = asLoose(apiItem);
  const tax = asLoose(item.tax);
  const unit = asLoose(item.inventoryUnit);
  const category = asLoose(item.category);
  const subCategory = asLoose(item.subCategory);
  const brand = asLoose(item.brand);

  const isService =
    typeof item.serviceName === "string" ||
    item.serviceCharge != null ||
    (typeof item.serviceCode === "string" && !item.itemName) ||
    String(category.categoryType || "").toUpperCase() === "SERVICE";

  const type: ItemType = isService ? "SERVICE" : "PRODUCT";

  const name = String(item.itemName ?? item.serviceName ?? "").trim();

  const code = String(item.itemCode ?? item.serviceCode ?? "").trim();

  // PRODUCT → inventory[0].sellingPrice | SERVICE → serviceCharge
  const rate = resolveRate(item, isService);

  const taxRate = toNumber(tax.gstRate ?? item.gstRate, isService ? 0 : 18);

  // Stock: services have none
  let stock: number | null = null;
  if (!isService) {
    const rows = Array.isArray(item.inventory) ? item.inventory : [];
    stock = rows.reduce((sum: number, row: unknown) => {
      const r = asLoose(row);
      return sum + toNumber(r.availableQuantity ?? r.quantity);
    }, 0);
  }
const inv = resolveInventoryFields(apiItem);
  return {
    id: String(item.id ?? ""),
    type,
    code,
    barcode: item.barcode != null ? String(item.barcode) : null,
    name,
    description: stripHtml(item.description),

    rate,
    unit:
      String(unit.shortName ?? unit.unitName ?? "").trim() ||
      (isService ? "JOB" : "NOS"),
    unitId:
      item.inventoryUnitId != null
        ? String(item.inventoryUnitId)
        : unit.id != null
          ? String(unit.id)
          : null,

    taxId: item.taxId != null ? String(item.taxId) : null,
    taxRate,
    cgstRate: toNumberOrNull(tax.cgst),
    sgstRate: toNumberOrNull(tax.sgst),
    igstRate: toNumberOrNull(tax.igst),
    utgstRate: toNumberOrNull(tax.ugst ?? tax.utgst),
    cessRate: toNumberOrNull(tax.cess),

    hsnSacCode:
      (item.hsnCode != null ? String(item.hsnCode) : null) ??
      (item.sacCode != null ? String(item.sacCode) : null),

    categoryId:
      item.categoryId != null
        ? String(item.categoryId)
        : category.id != null
          ? String(category.id)
          : null,
    categoryName:
      category.categoryName != null ? String(category.categoryName) : null,
    subCategoryId:
      item.subCategoryId != null
        ? String(item.subCategoryId)
        : subCategory.id != null
          ? String(subCategory.id)
          : null,
    subCategoryName:
      subCategory.subCategoryName != null
        ? String(subCategory.subCategoryName)
        : null,
    brandId:
      item.brandId != null
        ? String(item.brandId)
        : brand.id != null
          ? String(brand.id)
          : null,
    brandName: brand.brandName != null ? String(brand.brandName) : null,

    stock,
    minStock: toNumberOrNull(item.minimumStock),
    maxStock: toNumberOrNull(item.maximumStock),

    //newly added
    batchNumber: inv.batchNumber,
batchId: inv.batchId,
variantId: inv.variantId,
freeQuantity: inv.freeQuantity,
  };
}
