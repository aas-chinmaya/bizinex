import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { getErrorMessage, purchaseService } from "../services/purchase.service";
import type { PurchaseEntry, PurchasePayload, ViewMode } from "../types/purchase.types";

export interface PurchaseState {
  list: PurchaseEntry[];
  selected: PurchaseEntry | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
  viewMode: ViewMode;
  contextKey: string;
  listsByContext: Record<string, {
    list: PurchaseEntry[];
    status: "loading" | "succeeded" | "failed";
    error: string | null;
    requestId?: string;
  }>;
}

const initialState: PurchaseState = {
  list: [],
  selected: null,
  loading: false,
  saving: false,
  error: null,
  viewMode: "table",
  contextKey: "",
  listsByContext: {},
};

type ThunkConfig = { rejectValue: string };
type FetchPurchasesArgs = { contextKey: string; force?: boolean };

export const fetchPurchases = createAsyncThunk<PurchaseEntry[], FetchPurchasesArgs, ThunkConfig>(
  "purchase/fetchAll",
  async (_args, { rejectWithValue }) => {
    try {
      return await purchaseService.getAll();
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  },
  {
    condition: ({ contextKey, force }, { getState }) => {
      if (force) return true;
      const cached = (getState() as PurchaseRootState).purchase.listsByContext[contextKey];
      return cached?.status !== "loading" && cached?.status !== "succeeded";
    },
  }
);

export const fetchPurchaseById = createAsyncThunk<PurchaseEntry, string, ThunkConfig>(
  "purchase/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      return await purchaseService.getById(id);
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  }
);

export const createPurchase = createAsyncThunk<PurchaseEntry, PurchasePayload, ThunkConfig>(
  "purchase/create",
  async (payload, { rejectWithValue }) => {
    try {
      return await purchaseService.create(payload);
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  }
);

export const updatePurchase = createAsyncThunk<
  PurchaseEntry,
  { id: string; data: PurchasePayload },
  ThunkConfig
>("purchase/update", async ({ id, data }, { rejectWithValue }) => {
  try {
    return await purchaseService.update(id, data);
  } catch (e) {
    return rejectWithValue(getErrorMessage(e));
  }
});

const purchaseSlice = createSlice({
  name: "purchase",
  initialState,
  reducers: {
    setViewMode(state, action: PayloadAction<ViewMode>) {
      state.viewMode = action.payload;
    },
    clearError(state) {
      state.error = null;
    },
    clearSelected(state) {
      state.selected = null;
    },
    clearForContextChange(state) {
      state.list = [];
      state.selected = null;
      state.loading = false;
      state.error = null;
    },
    setPurchaseContext(state, action: PayloadAction<string>) {
      state.contextKey = action.payload;
      const cached = state.listsByContext[action.payload];
      state.list = cached?.list ?? [];
      state.loading = cached?.status === "loading";
      state.error = cached?.status === "failed" ? cached.error : null;
      state.selected = null;
    },
    markInventoryComplete(state, action: PayloadAction<string>) {
      const entry = state.list.find((purchase) => purchase.id === action.payload);
      if (entry) entry.status = "COMPLETED";
      const cached = state.listsByContext[state.contextKey];
      const cachedEntry = cached?.list.find((purchase) => purchase.id === action.payload);
      if (cachedEntry) cachedEntry.status = "COMPLETED";
      if (state.selected?.id === action.payload) state.selected.status = "COMPLETED";
    },
  },
  extraReducers: (builder) => {
    builder
      // fetch all
      .addCase(fetchPurchases.pending, (s, a) => {
        const contextKey = a.meta.arg.contextKey;
        const cached = s.listsByContext[contextKey];
        s.listsByContext[contextKey] = {
          list: cached?.list ?? [],
          status: "loading",
          error: null,
          requestId: a.meta.requestId,
        };
        if (s.contextKey === contextKey) {
          s.loading = true;
          s.error = null;
        }
      })
      .addCase(fetchPurchases.fulfilled, (s, a) => {
        const contextKey = a.meta.arg.contextKey;
        const cached = s.listsByContext[contextKey];
        if (cached?.requestId !== a.meta.requestId) return;
        s.listsByContext[contextKey] = {
          list: a.payload,
          status: "succeeded",
          error: null,
        };
        if (s.contextKey === contextKey) {
          s.loading = false;
          s.list = a.payload;
          s.error = null;
        }
      })
      .addCase(fetchPurchases.rejected, (s, a) => {
        const contextKey = a.meta.arg.contextKey;
        const cached = s.listsByContext[contextKey];
        if (cached?.requestId !== a.meta.requestId) return;
        const error = a.payload ?? "Could not load purchases";
        s.listsByContext[contextKey] = {
          list: cached.list,
          status: "failed",
          error,
        };
        if (s.contextKey === contextKey) {
          s.loading = false;
          s.error = error;
        }
      })
      // fetch one
      .addCase(fetchPurchaseById.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(fetchPurchaseById.fulfilled, (s, a) => {
        s.loading = false;
        s.selected = a.payload;
      })
      .addCase(fetchPurchaseById.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload ?? "Could not load purchase";
      })
      // create
      .addCase(createPurchase.pending, (s) => {
        s.saving = true;
        s.error = null;
      })
      .addCase(createPurchase.fulfilled, (s, a) => {
        s.saving = false;
        s.list.unshift(a.payload);
        const cached = s.listsByContext[s.contextKey];
        if (cached) cached.list.unshift(a.payload);
      })
      .addCase(createPurchase.rejected, (s, a) => {
        s.saving = false;
        s.error = a.payload ?? "Could not save purchase";
      })
      // update
      .addCase(updatePurchase.pending, (s) => {
        s.saving = true;
        s.error = null;
      })
      .addCase(updatePurchase.fulfilled, (s, a) => {
        s.saving = false;
        s.list = s.list.map((p) => (p.id === a.payload.id ? a.payload : p));
        const cached = s.listsByContext[s.contextKey];
        if (cached) {
          cached.list = cached.list.map((purchase) =>
            purchase.id === a.payload.id ? a.payload : purchase,
          );
        }
        if (s.selected?.id === a.payload.id) s.selected = a.payload;
      })
      .addCase(updatePurchase.rejected, (s, a) => {
        s.saving = false;
        s.error = a.payload ?? "Could not update purchase";
      });
  },
});

export const {
  setViewMode,
  clearError,
  clearSelected,
  clearForContextChange,
  setPurchaseContext,
  markInventoryComplete,
} = purchaseSlice.actions;
export default purchaseSlice.reducer;

// Minimal root-state shape so selectors don't import your store (avoids circular imports)
export interface PurchaseRootState {
  purchase: PurchaseState;
}
export const selectPurchase = (state: PurchaseRootState) => state.purchase;
