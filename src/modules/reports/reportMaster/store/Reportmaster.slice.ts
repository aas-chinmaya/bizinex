import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { RootState } from "@/store/store";

import { getReportMasterErrorMessage, reportMasterService } from "../services/report.services";
import type {
  ApiResponse,
  GenerateReportPayload,
  ReportMaster,
  ReportMasterListParams,
  ReportMasterPayload,
  ReportPreviewData,
  UpdateReportMasterPayload,
} from "../types/Reportmaster.types";

export type ReportStatusFilter = "all" | "active" | "inactive";
type RequestStatus = "idle" | "loading" | "succeeded" | "failed";
type ThunkConfig = { rejectValue: string };

interface ReportMasterState {
  reports: ReportMaster[];
  allReports: ReportMaster[];
  selectedReport: ReportMaster | null;
  count: number;
  listStatus: RequestStatus;
  allListStatus: RequestStatus;
  saving: boolean;
  deactivating: boolean;
  error: string | null;
  generating: boolean;
  generatedReportId: string | null;
  generatedReports: Record<
    string,
    { reportId: string; expiresAt: number }
  >;
  generateError: string | null;
  preview: ReportPreviewData | null;
  previewStatus: RequestStatus;
  previewError: string | null;
  previewRequestId?: string;

  search: string;
  category: string;
  status: ReportStatusFilter;
  isFormOpen: boolean;
  editingId: string | null;
}

const initialState: ReportMasterState = {
  reports: [],
  allReports: [],
  selectedReport: null,
  count: 0,
  listStatus: "idle",
  allListStatus: "idle",
  saving: false,
  deactivating: false,
  error: null,
  generating: false,
  generatedReportId: null,
  generatedReports: {},
  generateError: null,
  preview: null,
  previewStatus: "idle",
  previewError: null,
  search: "",
  category: "",
  status: "all",
  isFormOpen: false,
  editingId: null,
};

const reportMasterThunk = <Returned, Argument>(
  typePrefix: string,
  request: (argument: Argument) => Promise<Returned>,
) =>
  createAsyncThunk<Returned, Argument, ThunkConfig>(
    typePrefix,
    async (argument, { rejectWithValue }) => {
      try {
        return await request(argument);
      } catch (error) {
        return rejectWithValue(
          getReportMasterErrorMessage(error, "Unable to complete the report request."),
        );
      }
    },
  );

export const fetchReportMasters = reportMasterThunk<
  ApiResponse<ReportMaster[]>,
  ReportMasterListParams | undefined
>(
  "reportMaster/fetchAll",
  (params) => reportMasterService.getAll(params),
);

export const fetchAllReportMasters = reportMasterThunk<
  ApiResponse<ReportMaster[]>,
  void
>(
  "reportMaster/fetchAllForCategories",
  () => reportMasterService.getAll(),
);

export const fetchReportMasterById = reportMasterThunk<
  ApiResponse<ReportMaster>,
  string
>(
  "reportMaster/fetchById",
  (id) => reportMasterService.getById(id),
);

export const createReportMaster = reportMasterThunk<
  ApiResponse<ReportMaster>,
  ReportMasterPayload
>(
  "reportMaster/create",
  (data) => reportMasterService.create(data),
);

export const updateReportMaster = reportMasterThunk<
  ApiResponse<ReportMaster>,
  { id: string; data: UpdateReportMasterPayload }
>(
  "reportMaster/update",
  ({ id, data }) => reportMasterService.update(id, data),
);

export const deactivateReportMaster = reportMasterThunk<
  ApiResponse<ReportMaster>,
  string
>(
  "reportMaster/deactivate",
  (id) => reportMasterService.deactivate(id),
);

export const generateReport = reportMasterThunk<string, GenerateReportPayload>(
  "reportMaster/generateReport",
  (payload) => reportMasterService.generate(payload),
);

export const fetchReportPreview = reportMasterThunk<
  ReportPreviewData,
  { reportId: string; page: number; limit: number }
>(
  "reportMaster/fetchReportPreview",
  ({ reportId, page, limit }) =>
    reportMasterService.getPreview(reportId, page, limit),
);

const reportMasterSlice = createSlice({
  name: "reportMaster",
  initialState,
  reducers: {
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
    },
    setCategory(state, action: PayloadAction<string>) {
      state.category = action.payload;
    },
    setStatus(state, action: PayloadAction<ReportStatusFilter>) {
      state.status = action.payload;
    },
    resetFilters(state) {
      state.search = "";
      state.category = "";
      state.status = "all";
    },
    openCreateForm(state) {
      state.isFormOpen = true;
      state.editingId = null;
    },
    openEditForm(state, action: PayloadAction<string>) {
      state.isFormOpen = true;
      state.editingId = action.payload;
    },
    closeForm(state) {
      state.isFormOpen = false;
      state.editingId = null;
      state.selectedReport = null;
    },
    clearReportGeneration(state) {
      state.generatedReportId = null;
      state.generateError = null;
    },
    trackGeneratedReport(
      state,
      action: PayloadAction<{
        reportKey: string;
        reportId: string;
        expiresAt: number;
      }>,
    ) {
      state.generatedReports[action.payload.reportKey] = {
        reportId: action.payload.reportId,
        expiresAt: action.payload.expiresAt,
      };
    },
    clearReportPreview(state) {
      state.preview = null;
      state.previewStatus = "idle";
      state.previewError = null;
      state.previewRequestId = undefined;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReportMasters.pending, (state) => {
        state.listStatus = "loading";
        state.error = null;
      })
      .addCase(fetchReportMasters.fulfilled, (state, action) => {
        state.listStatus = "succeeded";
        state.reports = action.payload.data;
        state.count = action.payload.count ?? action.payload.data.length;
      })
      .addCase(fetchReportMasters.rejected, (state, action) => {
        state.listStatus = "failed";
        state.error = action.payload ?? "Could not load reports.";
      })
      .addCase(fetchAllReportMasters.pending, (state) => {
        state.allListStatus = "loading";
      })
      .addCase(fetchAllReportMasters.fulfilled, (state, action) => {
        state.allListStatus = "succeeded";
        state.allReports = action.payload.data;
      })
      .addCase(fetchAllReportMasters.rejected, (state) => {
        state.allListStatus = "failed";
      })
      .addCase(fetchReportMasterById.fulfilled, (state, action) => {
        state.selectedReport = action.payload.data;
      })
      .addCase(createReportMaster.pending, (state) => {
        state.saving = true;
      })
      .addCase(createReportMaster.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(createReportMaster.rejected, (state) => {
        state.saving = false;
      })
      .addCase(updateReportMaster.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateReportMaster.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(updateReportMaster.rejected, (state) => {
        state.saving = false;
      })
      .addCase(deactivateReportMaster.pending, (state) => {
        state.deactivating = true;
      })
      .addCase(deactivateReportMaster.fulfilled, (state) => {
        state.deactivating = false;
      })
      .addCase(deactivateReportMaster.rejected, (state) => {
        state.deactivating = false;
      })
      .addCase(generateReport.pending, (state) => {
        state.generating = true;
        state.generatedReportId = null;
        state.generateError = null;
      })
      .addCase(generateReport.fulfilled, (state, action) => {
        state.generating = false;
        state.generatedReportId = action.payload;
      })
      .addCase(generateReport.rejected, (state, action) => {
        state.generating = false;
        state.generateError =
          action.payload ?? "Could not generate the report.";
      })
      .addCase(fetchReportPreview.pending, (state, action) => {
        state.previewStatus = "loading";
        state.preview = null;
        state.previewError = null;
        state.previewRequestId = action.meta.requestId;
      })
      .addCase(fetchReportPreview.fulfilled, (state, action) => {
        if (state.previewRequestId !== action.meta.requestId) return;
        state.previewStatus = "succeeded";
        state.preview = action.payload;
        state.previewRequestId = undefined;
      })
      .addCase(fetchReportPreview.rejected, (state, action) => {
        if (state.previewRequestId !== action.meta.requestId) return;
        state.previewStatus = "failed";
        state.previewError =
          action.payload ?? "Could not load the report preview.";
        state.previewRequestId = undefined;
      });
  },
});

export const {
  setSearch,
  setCategory,
  setStatus,
  resetFilters,
  openCreateForm,
  openEditForm,
  closeForm,
  clearReportGeneration,
  trackGeneratedReport,
  clearReportPreview,
} = reportMasterSlice.actions;

export const selectReportFilters = (state: RootState) => ({
  search: state.reportMaster.search,
  category: state.reportMaster.category,
  status: state.reportMaster.status,
});

export const selectReportFormState = (state: RootState) => ({
  isFormOpen: state.reportMaster.isFormOpen,
  editingId: state.reportMaster.editingId,
});

export default reportMasterSlice.reducer;
