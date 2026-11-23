import {
  productSearchApi,
  stockAdjustmentApi,
} from "../api/stock-adjustment.api";
import type {
  CreateStockAdjustmentPayload,
  InventoryProductOption,
  StockAdjustmentRecord,
} from "../types/stock-adjustment.types";
import {
  getApiTotal,
  getApiRecord,
  getApiRows,
  normalizeInventoryProduct,
  normalizeStockAdjustment,
} from "../utils/stock-adjustment";

export const stockAdjustmentService = {
  async getAdjustments(page = 1, limit = 20, search = "") {
    const result = await this.getAdjustmentPage(page, limit, search);
    return result.records;
  },

  async getAdjustmentPage(page = 1, limit = 20, search = "") {
    const response = await stockAdjustmentApi.getAll(page, limit, search);
    const records = getApiRows(response, ["adjustments", "stockAdjustments"])
      .map(normalizeStockAdjustment)
      .filter((record): record is StockAdjustmentRecord => record !== null);

    return {
      records,
      total: getApiTotal(response, records.length),
    };
  },

  async getAdjustmentById(id: string) {
    const response = await stockAdjustmentApi.getById(id);
    const record = normalizeStockAdjustment(
      getApiRecord(response),
    );

    if (!record) {
      throw new Error("The stock adjustment response is invalid.");
    }

    return record;
  },

  async getProductsWithInventory(): Promise<InventoryProductOption[]> {
    const response = await productSearchApi.search("", 1, 1000);
    return getApiRows(response, ["products"])
      .map(normalizeInventoryProduct)
      .filter((product): product is InventoryProductOption => product !== null);
  },

  async searchProducts(search: string): Promise<InventoryProductOption[]> {
    const response = await productSearchApi.search(
      search,
      1,
      search.trim() ? 10 : 1000,
    );
    return getApiRows(response, ["products"])
      .map(normalizeInventoryProduct)
      .filter((product): product is InventoryProductOption => product !== null);
  },

  createAdjustment(payload: CreateStockAdjustmentPayload) {
    return stockAdjustmentApi.create(payload);
  },
};
