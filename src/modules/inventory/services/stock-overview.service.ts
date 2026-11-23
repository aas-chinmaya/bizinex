import {
  getInventoryById,
  searchProductsWithInventory,
} from "../api/stock-overview.api";
import type {
  StockOverviewFilters,
  StockOverviewPage,
  StockOverviewProductDetails,
} from "../types/stock-overview.types";
import {
  normalizeStockOverviewPage,
  normalizeStockOverviewProductDetails,
} from "../utils/stock-overview";

export const stockOverviewService = {
  async getInventoryDetails(
    inventoryId: string,
  ): Promise<StockOverviewProductDetails> {
    const response = await getInventoryById(inventoryId);
    const details = normalizeStockOverviewProductDetails(
      response,
      inventoryId,
    );

    if (!details) {
      throw new Error("The inventory details response is invalid.");
    }

    return details;
  },

  async getPage(
    page: number,
    limit: number,
    search: string,
    filters: StockOverviewFilters,
  ): Promise<StockOverviewPage> {
    const response = await searchProductsWithInventory(
      search,
      page,
      limit,
      filters,
    );
    return normalizeStockOverviewPage(response);
  },
};
