import api from "@/services/api";
import type { WarehouseOccupancyStatus } from "../types";

export const occupancyApi = {
  update(binLocationId: string, occupancyStatus: WarehouseOccupancyStatus) {
    return api.put(`/warehouse/update-occupancy/${encodeURIComponent(binLocationId)}`, {
      binLocationId,
      occupancyStatus,
    });
  },
};
