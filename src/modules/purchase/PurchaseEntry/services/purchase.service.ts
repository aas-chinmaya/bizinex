import axios from "axios";
import { purchaseApi } from "../api/purchase.api";
import type { PurchaseEntry, PurchasePayload } from "../types/purchase.types";

export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message ?? error.message;
  }
  return error instanceof Error ? error.message : "Something went wrong";
};

export const purchaseService = {
  create: async (payload: PurchasePayload): Promise<PurchaseEntry> =>
    (await purchaseApi.create(payload)).data.data,

  getAll: async (): Promise<PurchaseEntry[]> =>
    (await purchaseApi.getAll()).data.data,

  getById: async (id: string): Promise<PurchaseEntry> =>
    (await purchaseApi.getById(id)).data.data,

  update: async (id: string, payload: PurchasePayload): Promise<PurchaseEntry> =>
    (await purchaseApi.update(id, payload)).data.data,

};
