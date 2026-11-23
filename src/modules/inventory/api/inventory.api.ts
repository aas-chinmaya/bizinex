import api from "@/services/api";

export const inventoryApi = {
  createOpeningStock: (purchaseEntryId: string) =>
    api.post("/inventory/opening-stock", { purchaseEntryId }),
};
