const REPORT_MASTER_BASE = "/report-masters";
const REPORTS_BASE = "/reports";

export const REPORT_MASTER_ENDPOINTS = {
  CREATE: `${REPORT_MASTER_BASE}/create`,
  LIST: `${REPORT_MASTER_BASE}/list-reports`,
  BY_ID: (id: string) => `${REPORT_MASTER_BASE}/${encodeURIComponent(id)}`,
  UPDATE: (id: string) => `${REPORT_MASTER_BASE}/${encodeURIComponent(id)}`,
  DEACTIVATE: (id: string) =>
    `${REPORT_MASTER_BASE}/${encodeURIComponent(id)}/deactivate`,
  GENERATE: `${REPORTS_BASE}/generate`,
  PREVIEW: (reportId: string) =>
    `${REPORTS_BASE}/${encodeURIComponent(reportId)}/preview`,
  EXPORT: (reportId: string) =>
    `${REPORTS_BASE}/${encodeURIComponent(reportId)}/export`,
};