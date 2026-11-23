import api from "@/services/api";
import type { ApiResponse, PurchaseEntry, PurchasePayload } from "../types/purchase.types";

const PURCHASE_BASE = "/purchase";

export const purchaseApi = {
  getFreeLocations: () =>
    api.get<ApiResponse<FreeRackLocation[]>>("/warehouse/free-locations"),

  create: (payload: PurchasePayload) =>
    api.post<ApiResponse<PurchaseEntry>>(`${PURCHASE_BASE}`, payload),

  getAll: () => api.get<ApiResponse<PurchaseEntry[]>>(`${PURCHASE_BASE}`),

  getById: (id: string) =>
    api.get<ApiResponse<PurchaseEntry>>(`${PURCHASE_BASE}/${id}`),

  update: (id: string, payload: PurchasePayload) =>
    api.put<ApiResponse<PurchaseEntry>>(`${PURCHASE_BASE}/${id}`, payload),
};

export interface FreeRackLocation {
  id: string;
  binLocationId: string;
  occupancyStatus: "FREE";
  locationType: "RACK" | "SHELF" | "BIN";
}
