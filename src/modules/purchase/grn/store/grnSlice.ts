import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { GRNFilters } from "../types/grn.types";

export const initialGRNFilters: GRNFilters = {
  page: 1,
  limit: 10,
  search: "",
  grnStatus: "",
  vendorId: "",
  startDate: "",
  endDate: "",
};

const grnSlice = createSlice({
  name: "grn",
  initialState: { filters: initialGRNFilters },
  reducers: {
    // any filter change except an explicit page change resets to page 1
    setGRNFilters(state, action: PayloadAction<Partial<GRNFilters>>) {
      const keepPage = "page" in action.payload;
      state.filters = {
        ...state.filters,
        ...action.payload,
        ...(keepPage ? {} : { page: 1 }),
      };
    },
    resetGRNFilters(state) {
      state.filters = initialGRNFilters;
    },
  },
});

export const { setGRNFilters, resetGRNFilters } = grnSlice.actions;
export default grnSlice.reducer;
