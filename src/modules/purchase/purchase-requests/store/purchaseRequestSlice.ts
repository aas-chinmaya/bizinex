import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type {
  PurchaseRequest,
  PurchaseRequestPriority,
  PurchaseRequestStatus,
} from "../types/purchaseRequest.types";

export interface PurchaseRequestDraftItem {
  productId: string;
  requiredQty: string;
  remarks: string;
}

export interface PurchaseRequestDraft {
  requiredDate: string; // "YYYY-MM-DD", applied to every item on save
  priority: PurchaseRequestPriority;
  remarks: string;
  items: PurchaseRequestDraftItem[];
}

interface PurchaseRequestState {
  search: string;
  statusFilter: PurchaseRequestStatus | "";
  page: number;
  limit: number;
  draft: PurchaseRequestDraft;
}

const emptyDraftItem = (): PurchaseRequestDraftItem => ({
  productId: "",
  requiredQty: "1",
  remarks: "",
});

const createInitialDraft = (): PurchaseRequestDraft => ({
  requiredDate: "",
  priority: "MEDIUM",
  remarks: "",
  items: [emptyDraftItem()],
});

const initialState: PurchaseRequestState = {
  search: "",
  statusFilter: "",
  page: 1,
  limit: 10,
  draft: createInitialDraft(),
};

const purchaseRequestSlice = createSlice({
  name: "purchaseRequest",
  initialState,
  reducers: {
    setPurchaseRequestSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
      state.page = 1;
    },

    setPurchaseRequestStatusFilter(
      state,
      action: PayloadAction<PurchaseRequestStatus | "">
    ) {
      state.statusFilter = action.payload;
      state.page = 1;
    },

    setPurchaseRequestPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },

    setPurchaseRequestLimit(state, action: PayloadAction<number>) {
      state.limit = action.payload;
      state.page = 1;
    },

    setPurchaseRequestDraft(
      state,
      action: PayloadAction<PurchaseRequestDraft>
    ) {
      state.draft = action.payload;
    },

    updatePurchaseRequestDraftField(
      state,
      action: PayloadAction<
        | { field: "requiredDate" | "remarks"; value: string }
        | { field: "priority"; value: PurchaseRequestPriority }
      >
    ) {
      const { field, value } = action.payload;

      if (field === "priority") {
        state.draft.priority = value;
      } else {
        state.draft[field] = value;
      }
    },

    setPurchaseRequestDraftItems(
      state,
      action: PayloadAction<PurchaseRequestDraftItem[]>
    ) {
      state.draft.items = action.payload;
    },

    resetPurchaseRequestDraft(state) {
      state.draft = createInitialDraft();
    },

    /** Fill the draft from a request returned by the API. */
    hydratePurchaseRequestDraft(
      state,
      action: PayloadAction<PurchaseRequest>
    ) {
      const request = action.payload;

      const items: PurchaseRequestDraftItem[] = (request.items || []).map(
        (item) => ({
          // The API expects itemCode, not the database UUID.
          productId: item.product?.itemCode ?? item.productId,
          requiredQty: String(item.requiredQty),
          remarks: item.remarks || "",
        })
      );

      state.draft = {
        // Dates are stored per item; use the first one that is set.
        requiredDate:
          request.items?.find((item) => item.requiredDate)?.requiredDate?.slice(
            0,
            10
          ) || "",
        priority: request.priority || "MEDIUM",
        remarks: request.remarks || "",
        items: items.length ? items : [emptyDraftItem()],
      };
    },
  },
});

export const {
  setPurchaseRequestSearch,
  setPurchaseRequestStatusFilter,
  setPurchaseRequestPage,
  setPurchaseRequestLimit,
  setPurchaseRequestDraft,
  updatePurchaseRequestDraftField,
  setPurchaseRequestDraftItems,
  resetPurchaseRequestDraft,
  hydratePurchaseRequestDraft,
} = purchaseRequestSlice.actions;

export default purchaseRequestSlice.reducer;