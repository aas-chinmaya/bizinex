import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { isAxiosError } from "axios";
import type { CustomerOverviewDashboard } from "../types";
import { customersService } from "../services/customers.service";

interface CustomerOverviewState {
  data: CustomerOverviewDashboard | null;
  loading: boolean;
  error: string | null;
  requestId: string | null;
}

const initialState: CustomerOverviewState = {
  data: null,
  loading: false,
  error: null,
  requestId: null,
};

function getErrorMessage(error: unknown): string {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || error.message;
  }

  return error instanceof Error ? error.message : "Failed to load customer dashboard.";
}

export const fetchCustomerOverviewDashboard = createAsyncThunk<
  CustomerOverviewDashboard,
  void,
  { rejectValue: string }
>(
  "customerOverview/fetchDashboard",
  async (_, { rejectWithValue }) => {
    try {
      return await customersService.getCustomerOverviewDashboard();
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const customerOverviewSlice = createSlice({
  name: "customerOverview",
  initialState,
  reducers: {
    clearCustomerOverview(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
      state.requestId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomerOverviewDashboard.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchCustomerOverviewDashboard.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.data = action.payload;
        state.loading = false;
        state.error = null;
        state.requestId = null;
      })
      .addCase(fetchCustomerOverviewDashboard.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.loading = false;
        state.error = action.payload || action.error.message || "Failed to load customer dashboard.";
        state.requestId = null;
      });
  },
});

export const { clearCustomerOverview } = customerOverviewSlice.actions;
export default customerOverviewSlice.reducer;
