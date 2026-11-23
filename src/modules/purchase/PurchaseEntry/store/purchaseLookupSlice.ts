import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { UnknownAction } from "redux";
import type { ThunkAction } from "redux-thunk";
import type { RootState } from "@/store/store";

export interface PurchaseLookupOption {
  value: string;
  label: string;
  parentId?: string;
}

export type PurchaseLookupGroup = Record<string, PurchaseLookupOption[]>;

interface PurchaseLookupEntry {
  status: "loading" | "succeeded" | "failed";
  value: PurchaseLookupGroup;
  error: string | null;
}

export interface PurchaseLookupState {
  entries: Record<string, PurchaseLookupEntry>;
}

const initialState: PurchaseLookupState = {
  entries: {},
};

const purchaseLookupSlice = createSlice({
  name: "purchaseLookups",
  initialState,
  reducers: {
    lookupLoadStarted(state, action: PayloadAction<string>) {
      state.entries[action.payload] = {
        status: "loading",
        value: {},
        error: null,
      };
    },
    lookupLoadSucceeded(
      state,
      action: PayloadAction<{ key: string; value: PurchaseLookupGroup }>,
    ) {
      state.entries[action.payload.key] = {
        status: "succeeded",
        value: action.payload.value,
        error: null,
      };
    },
    lookupLoadFailed(
      state,
      action: PayloadAction<{ key: string; error: string }>,
    ) {
      state.entries[action.payload.key] = {
        status: "failed",
        value: {},
        error: action.payload.error,
      };
    },
  },
});

export const {
  lookupLoadStarted,
  lookupLoadSucceeded,
  lookupLoadFailed,
} = purchaseLookupSlice.actions;

type AppThunk = ThunkAction<Promise<void>, RootState, unknown, UnknownAction>;

export const loadPurchaseLookupCache = (
  key: string,
  load: () => Promise<PurchaseLookupGroup>,
  errorMessage: (error: unknown) => string,
): AppThunk =>
  async (dispatch, getState) => {
    const existing = getState().purchaseLookup.entries[key];
    if (existing?.status === "loading" || existing?.status === "succeeded") return;

    dispatch(lookupLoadStarted(key));
    try {
      const value = await load();
      dispatch(lookupLoadSucceeded({ key, value }));
    } catch (error) {
      dispatch(lookupLoadFailed({ key, error: errorMessage(error) }));
    }
  };

export default purchaseLookupSlice.reducer;
