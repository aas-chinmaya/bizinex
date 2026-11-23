import { occupancyApi } from "../api/occupancy.api";
import type { WarehouseOccupancyStatus } from "../types";

export const occupancyService = {
  update(binLocationId: string, occupancyStatus: WarehouseOccupancyStatus) {
    return occupancyApi.update(binLocationId, occupancyStatus);
  },
};
