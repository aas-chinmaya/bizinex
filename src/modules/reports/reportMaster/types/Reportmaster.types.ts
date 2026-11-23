export type ReportFormat = "EXCEL" | "PDF";

export const REPORT_FORMATS: ReportFormat[] = ["EXCEL", "PDF"];

export interface ReportMaster {
  id: string;
  reportKey: string;
  name: string;
  category: string;
  description: string | null;
  supportedFormats: ReportFormat[];
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReportMasterListParams {
  category?: string;
  search?: string;
  isActive?: boolean;
}

export interface ReportMasterPayload {
  reportKey: string;
  name: string;
  category: string;
  description?: string | null;
  supportedFormats?: ReportFormat[];
  isActive?: boolean;
  displayOrder?: number;
}

export type UpdateReportMasterPayload = Partial<ReportMasterPayload>;

export interface GenerateReportPayload {
  reportKey: string;
  filters: {
    fromDate: string;
    toDate: string;
  };
}

export interface ReportPreviewColumn {
  key: string;
  label: string;
}

export interface ReportPreviewData {
  reportName?: string;
  columns: ReportPreviewColumn[];
  rows: Record<string, unknown>[];
  pagination: {
    page: number;
    limit: number;
    totalRecords?: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  count?: number;
}