import api from "@/services/api";
import type { StockOverviewFilters } from "../types/stock-overview.types";

export function getInventoryById(id: string) {
  return api.get(`/inventory/getinventorybyid/${encodeURIComponent(id)}`);
}

export function searchProductsWithInventory(
  search = "",
  page = 1,
  limit = 10,
  filters: StockOverviewFilters = {},
) {
  const filter = [
    filters.category && filters.category !== "all" &&
      `category:${filters.category.trim().toLocaleLowerCase()}`,
    filters.brand && filters.brand !== "all" &&
      `brand:${filters.brand.trim().toLocaleLowerCase()}`,
    filters.status && filters.status !== "all" &&
      `status:${filters.status.trim().toLocaleLowerCase()}`,
  ]
    .filter((value): value is string => Boolean(value))
    .join(",");

  return api.get("/inventory/products-with-inventory", {
    params: { page, limit, search, ...(filter ? { filter } : {}) },
    paramsSerializer: {
      encode: (value) => encodeURIComponent(value),
    },
  });
}