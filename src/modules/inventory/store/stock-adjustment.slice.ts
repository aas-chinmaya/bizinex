import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { stockAdjustmentService } from "../services/stock-adjustment.service";
import type { RootState } from "@/store/store";
import type {
  CreateStockAdjustmentPayload,
  StockAdjustmentRecord,
} from "../types/stock-adjustment.types";
import { getErrorMessage } from "../utils/stock-adjustment";

interface StockAdjustmentState {
  records: StockAdjustmentRecord[];
  status: "idle" | "loading" | "succeeded" | "failed";
  saving: boolean;
  error: string | null;
}

const initialState: StockAdjustmentState = {
  records: [],
  status: "idle",
  saving: false,
  error: null,
};

export const fetchStockAdjustments = createAsyncThunk<
  StockAdjustmentRecord[],
  void,
  { rejectValue: string; state: RootState }
>(
  "inventory/stockAdjustments/fetch",
  async (_, { rejectWithValue }) => {
    try {
      return await stockAdjustmentService.getAdjustments();
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Unable to load stock adjustments."),
      );
    }
  },
  {
    condition: (_, { getState }) =>
      getState().stockAdjustments.status !== "loading",
  },
);

export const createStockAdjustment = createAsyncThunk<
  void,
  CreateStockAdjustmentPayload,
  { rejectValue: string }
>("inventory/stockAdjustments/create", async (payload, { rejectWithValue }) => {
  try {
    await stockAdjustmentService.createAdjustment(payload);
  } catch (error) {
    return rejectWithValue(
      getErrorMessage(error, "Unable to save the stock adjustment."),
    );
  }
});

const stockAdjustmentSlice = createSlice({
  name: "stockAdjustments",
  initialState,
  reducers: {
    clearStockAdjustmentError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStockAdjustments.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchStockAdjustments.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.records = action.payload;
      })
      .addCase(fetchStockAdjustments.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Unable to load stock adjustments.";
      })
      .addCase(createStockAdjustment.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createStockAdjustment.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(createStockAdjustment.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload ?? "Unable to save the stock adjustment.";
      });
  },
});

export const { clearStockAdjustmentError } = stockAdjustmentSlice.actions;
export default stockAdjustmentSlice.reducer;
