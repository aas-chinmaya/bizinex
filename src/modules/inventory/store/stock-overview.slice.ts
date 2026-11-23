import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";
import { stockOverviewService } from "../services/stock-overview.service";
import type {
  StockOverviewPage,
  StockOverviewProduct,
  StockOverviewQuery,
} from "../types/stock-overview.types";
import { getErrorMessage } from "../utils/stock-adjustment";

interface StockOverviewState {
  products: StockOverviewProduct[];
  total: number;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  currentRequestId?: string;
}

const initialState: StockOverviewState = {
  products: [],
  total: 0,
  status: "idle",
  error: null,
};

export const fetchStockOverview = createAsyncThunk<
  StockOverviewPage,
  StockOverviewQuery,
  { rejectValue: string }
>(
  "inventory/stockOverview/fetch",
  async (query, { rejectWithValue }) => {
    try {
      return await stockOverviewService.getPage(
        query.page,
        query.limit,
        query.search,
        query.filters,
      );
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Unable to load stock overview."),
      );
    }
  },
);

const stockOverviewSlice = createSlice({
  name: "stockOverview",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStockOverview.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.currentRequestId = action.meta.requestId;
      })
      .addCase(fetchStockOverview.fulfilled, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;
        state.status = "succeeded";
        state.products = action.payload.products;
        state.total = action.payload.total;
        state.currentRequestId = undefined;
      })
      .addCase(fetchStockOverview.rejected, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;
        state.status = "failed";
        state.error =
          action.payload ?? "Unable to load stock overview.";
        state.products = [];
        state.total = 0;
        state.currentRequestId = undefined;
      });
  },
});

export const selectStockOverview = (state: RootState) => state.stockOverview;

export default stockOverviewSlice.reducer;
