import api from "@/services/api";
import type { CreateStockAdjustmentPayload } from "../types/stock-adjustment.types";


export const productSearchApi = {
  search(search = "", page = 1, limit = 10) {
    return api.get("/inventory/products-with-inventory", {
      params: { page, limit, search },
    });
  },
};

export const stockAdjustmentApi = {
  getAll(page = 1, limit = 20, search = "") {
    return api.get("/inventory/getallstock-adjustments", {
      params: { page, limit, search },
    });
  },

  getById(id: string) {
    return api.get(`/inventory/getallstock-transactions/${id}`);
  },

  create(payload: CreateStockAdjustmentPayload) {
    return api.post("/inventory/stock-adjustment", payload);
  },
};
