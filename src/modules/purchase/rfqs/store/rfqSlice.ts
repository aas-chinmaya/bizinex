
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type {
  RFQStatus,
} from "@/modules/purchase/rfqs/types/rfq.types";

export interface RFQDraftItem {
  productId: string;
  itemCode: string;
  itemName: string;
  requestedQty: string;
  requiredDate: string;
  remarks: string;
}

export interface RFQDraftVendor {
  vendorId: string;
  vendorName: string;
  vendorEmail: string;
}

export interface RFQDraft {
  purchaseRequestId: string;
  submissionDeadline: string;
  currency: string;
  deliveryAddress: string;
  paymentTerms: string;
  deliveryTerms: string;
  termsAndConditions: string;
  notes: string;
  items: RFQDraftItem[];
  vendors: RFQDraftVendor[];
}

interface RFQState {
  search: string;
  statusFilter: RFQStatus | "";
  page: number;
  limit: number;
  draft: RFQDraft;
}

const emptyDraftItem = (): RFQDraftItem => ({
  productId: "",
  itemCode: "",
  itemName: "",
  requestedQty: "1",
  requiredDate: "",
  remarks: "",
});

const createInitialDraft = (): RFQDraft => ({
  purchaseRequestId: "",
  submissionDeadline: "",
  currency: "INR",
  deliveryAddress: "",
  paymentTerms: "",
  deliveryTerms: "",
  termsAndConditions: "",
  notes: "",
  items: [emptyDraftItem()],
  vendors: [],
});

const initialState: RFQState = {
  search: "",
  statusFilter: "",
  page: 1,
  limit: 10,
  draft: createInitialDraft(),
};

const rfqSlice = createSlice({
  name: "rfq",
  initialState,
  reducers: {
    setRFQSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
      state.page = 1;
    },

    setRFQStatusFilter(
      state,
      action: PayloadAction<RFQStatus | "">
    ) {
      state.statusFilter = action.payload;
      state.page = 1;
    },

    setRFQPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },

    setRFQLimit(state, action: PayloadAction<number>) {
      state.limit = action.payload;
      state.page = 1;
    },

    setRFQDraft(state, action: PayloadAction<RFQDraft>) {
      state.draft = action.payload;
    },

    updateRFQDraftField(
      state,
      action: PayloadAction<{
        field: keyof Omit<RFQDraft, "items" | "vendors">;
        value: string;
      }>
    ) {
      const { field, value } = action.payload;
      state.draft[field] = value;
    },

    setRFQDraftItems(
      state,
      action: PayloadAction<RFQDraftItem[]>
    ) {
      state.draft.items = action.payload;
    },

    setRFQDraftVendors(
      state,
      action: PayloadAction<RFQDraftVendor[]>
    ) {
      state.draft.vendors = action.payload;
    },

    resetRFQDraft(state) {
      state.draft = createInitialDraft();
    },
  },
});

export const {
  setRFQSearch,
  setRFQStatusFilter,
  setRFQPage,
  setRFQLimit,
  setRFQDraft,
  updateRFQDraftField,
  setRFQDraftItems,
  setRFQDraftVendors,
  resetRFQDraft,
} = rfqSlice.actions;

export default rfqSlice.reducer;
