import api from "@/services/api";

import { REPORT_MASTER_ENDPOINTS } from "../endpoint/report.endpoint";
import type {
  ApiResponse,
  GenerateReportPayload,
  ReportMaster,
  ReportMasterListParams,
  ReportMasterPayload,
  ReportFormat,
  UpdateReportMasterPayload,
} from "../types/Reportmaster.types";

export const reportMasterApi = {
  getAll(params?: ReportMasterListParams) {
    return api.get<ApiResponse<ReportMaster[]>>(
      REPORT_MASTER_ENDPOINTS.LIST,
      { params },
    );
  },

  getById(id: string) {
    return api.get<ApiResponse<ReportMaster>>(
      REPORT_MASTER_ENDPOINTS.BY_ID(id),
    );
  },

  create(data: ReportMasterPayload) {
    return api.post<ApiResponse<ReportMaster>>(
      REPORT_MASTER_ENDPOINTS.CREATE,
      data,
    );
  },

  update(id: string, data: UpdateReportMasterPayload) {
    return api.patch<ApiResponse<ReportMaster>>(
      REPORT_MASTER_ENDPOINTS.UPDATE(id),
      data,
    );
  },

  deactivate(id: string) {
    return api.patch<ApiResponse<ReportMaster>>(
      REPORT_MASTER_ENDPOINTS.DEACTIVATE(id),
    );
  },

  generate(data: GenerateReportPayload) {
    return api.post<unknown>(REPORT_MASTER_ENDPOINTS.GENERATE, data);
  },

  getPreview(reportId: string, page: number, limit: number) {
    return api.get<unknown>(REPORT_MASTER_ENDPOINTS.PREVIEW(reportId), {
      params: { page, limit },
    });
  },

  export(reportId: string, format: ReportFormat) {
    return api.get<Blob>(REPORT_MASTER_ENDPOINTS.EXPORT(reportId), {
      params: { format },
      responseType: "blob",
    });
  },
};
