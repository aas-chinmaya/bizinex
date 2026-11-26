import { categoryApi } from "@/modules/items/api/category.api";
import { productApi } from "@/modules/items/api/product.api";
import type { PickedItem, RuleKind } from "../types";

interface CatalogRequest {
  kind: RuleKind;
  page: number;
  limit: number;
  search: string;
}

export interface CatalogItem extends PickedItem {
  category?: string;
  subCategory?: string;
  brand?: string;
  barcode?: string | null;
  categoryType?: "PRODUCT" | "SERVICE";
  active?: boolean;
}

export interface CatalogPage {
  items: CatalogItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface CatalogRecord {
  id: string;
  categoryName?: string;
  itemName?: string;
  itemCode?: string;
  image?: string | null;
  barcode?: string | null;
  category?: { categoryName?: string } | null;
  subCategory?: { subCategoryName?: string } | null;
  brand?: { brandName?: string } | null;
  categoryType?: CatalogItem["categoryType"];
  status?: boolean;
}

interface CatalogResponse {
  success: boolean;
  data?: {
    data: CatalogRecord[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export async function fetchCatalogPage({ kind, page, limit, search }: CatalogRequest): Promise<CatalogPage> {
  const response = kind === "category"
    ? await categoryApi.getAll({ page, limit, search })
    : await productApi.getAll(page, limit, search);
  const { success, data } = response.data as CatalogResponse;
  if (!success || !data || !Array.isArray(data.data)) throw new Error("Catalog page unavailable");

  return {
    items: data.data.map((item) => ({
      itemId: item.id,
      name: (kind === "category" ? item.categoryName : item.itemName) || item.id,
      sku: kind === "product" ? item.itemCode ?? "" : "",
      image: item.image,
      category: item.category?.categoryName,
      subCategory: item.subCategory?.subCategoryName,
      brand: item.brand?.brandName,
      barcode: item.barcode,
      categoryType: item.categoryType,
      active: item.status,
    })),
    page: data.page,
    limit: data.limit,
    total: data.total,
    totalPages: data.totalPages,
  };
}
