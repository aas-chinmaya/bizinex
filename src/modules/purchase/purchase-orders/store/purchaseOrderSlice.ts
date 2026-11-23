import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { PurchaseOrderStatus } from "@/modules/purchase/purchase-orders/types/Purchaseorder.types";
// Adjust this path to wherever RootState is exported in your project
import type { RootState } from "@/store/store";

interface PurchaseOrderState {
  filters: {
    search: string;
    status: PurchaseOrderStatus | "";
    vendorId: string;
    page: number;
    limit: number;
  };
  rejectModal: {
    open: boolean;
    poId: string | null;
  };
}

const initialState: PurchaseOrderState = {
  filters: { search: "", status: "", vendorId: "", page: 1, limit: 10 },
  rejectModal: { open: false, poId: null },
};

const purchaseOrderSlice = createSlice({
  name: "purchaseOrder",
  initialState,
  reducers: {
    setPOSearch(state, action: PayloadAction<string>) {
      state.filters.search = action.payload;
      state.filters.page = 1;
    },
    setPOStatusFilter(state, action: PayloadAction<PurchaseOrderStatus | "">) {
      state.filters.status = action.payload;
      state.filters.page = 1;
    },
    setPOVendorFilter(state, action: PayloadAction<string>) {
      state.filters.vendorId = action.payload;
      state.filters.page = 1;
    },
    setPOPage(state, action: PayloadAction<number>) {
      state.filters.page = action.payload;
    },
    resetPOFilters(state) {
      state.filters = initialState.filters;
    },
    openRejectModal(state, action: PayloadAction<string>) {
      state.rejectModal = { open: true, poId: action.payload };
    },
    closeRejectModal(state) {
      state.rejectModal = { open: false, poId: null };
    },
  },
});

export const {
  setPOSearch,
  setPOStatusFilter,
  setPOVendorFilter,
  setPOPage,
  resetPOFilters,
  openRejectModal,
  closeRejectModal,
} = purchaseOrderSlice.actions;

export const selectPOFilters = (state: RootState) => state.purchaseOrder.filters;
export const selectRejectModal = (state: RootState) => state.purchaseOrder.rejectModal;

export default purchaseOrderSlice.reducer;