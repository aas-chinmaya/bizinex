import { reportMasterApi } from "../api/Reportmaster.api";
import type {
  GenerateReportPayload,
  ReportFormat,
  ReportMasterListParams,
  ReportMasterPayload,
  ReportPreviewData,
  UpdateReportMasterPayload,
} from "../types/Reportmaster.types";

type UnknownRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is UnknownRecord =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const getPreviewColumn = (
  value: unknown,
): { key: string; label: string } | null => {
  if (typeof value === "string") {
    return { key: value, label: value };
  }
  if (!isRecord(value)) return null;

  const key = [value.key, value.field, value.accessorKey].find(
    (candidate): candidate is string =>
      typeof candidate === "string" && candidate.length > 0,
  );
  if (!key) return null;

  const label = [value.label, value.title, value.header].find(
    (candidate): candidate is string =>
      typeof candidate === "string" && candidate.length > 0,
  );
  return { key, label: label ?? key };
};

const getNumber = (values: unknown[]): number | undefined => {
  const value = values.find(
    (candidate) =>
      (typeof candidate === "number" || typeof candidate === "string") &&
      candidate !== "",
  );
  if (value === undefined) return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
};

const normalizePreview = (
  response: unknown,
  requestedPage: number,
  limit: number,
): ReportPreviewData => {
  let payload = response;
  const responseRecords: UnknownRecord[] = [];
  for (let depth = 0; depth < 2; depth += 1) {
    if (isRecord(payload)) responseRecords.push(payload);
    if (
      isRecord(payload) &&
      "data" in payload &&
      !("rows" in payload) &&
      !("records" in payload)
    ) {
      payload = payload.data;
    } else {
      break;
    }
  }

  const payloadRecord = isRecord(payload) ? payload : undefined;
  const rawRows = Array.isArray(payload)
    ? payload
    : Array.isArray(payloadRecord?.rows)
      ? payloadRecord.rows
      : Array.isArray(payloadRecord?.records)
        ? payloadRecord.records
        : undefined;

  if (!rawRows) {
    throw new Error("The report preview response did not contain report rows.");
  }

  const columns = Array.isArray(payloadRecord?.columns)
    ? payloadRecord.columns
        .map(getPreviewColumn)
        .filter((column): column is { key: string; label: string } => column !== null)
    : Array.isArray(payloadRecord?.headers)
      ? payloadRecord.headers
          .map(getPreviewColumn)
          .filter((column): column is { key: string; label: string } => column !== null)
      : [];

  let rows: Record<string, unknown>[];
  const objectRows = rawRows.filter(isRecord);
  if (objectRows.length === rawRows.length) {
    rows = objectRows;
  } else if (rawRows.every(Array.isArray) && columns.length > 0) {
    rows = rawRows.map((row) => {
      const values = row as unknown[];
      return columns.reduce<Record<string, unknown>>((record, column, index) => {
        record[column.key] = values[index] ?? null;
        return record;
      }, {});
    });
  } else if (rawRows.length === 0) {
    rows = [];
  } else {
    throw new Error(
      "The report preview must contain object rows or rows with matching columns.",
    );
  }

  const resolvedColumns =
    columns.length > 0
      ? columns
      : rows.length > 0
        ? Object.keys(rows[0]).map((key) => ({ key, label: key }))
        : [];
  const paginationRecord: UnknownRecord =
    responseRecords
      .map((record) => {
        const pagination = isRecord(record.pagination)
          ? record.pagination
          : isRecord(record.meta) && isRecord(record.meta.pagination)
            ? record.meta.pagination
            : isRecord(record.meta)
              ? record.meta
              : undefined;
        return pagination;
      })
      .find((record) => record !== undefined) ?? payloadRecord ?? {};
  const totalRecords = getNumber([
    paginationRecord.totalRecords,
    paginationRecord.total,
    paginationRecord.totalCount,
    paginationRecord.totalItems,
    paginationRecord.count,
  ]);
  const page =
    getNumber([paginationRecord.page, paginationRecord.currentPage]) ??
    requestedPage;
  const hasMore =
    typeof paginationRecord.hasNextPage === "boolean"
      ? paginationRecord.hasNextPage
      : typeof paginationRecord.hasMore === "boolean"
        ? paginationRecord.hasMore
        : rows.length === limit;
  const totalPages =
    getNumber([paginationRecord.totalPages]) ??
    Math.max(
      page,
      Math.ceil((totalRecords ?? (page - 1) * limit + rows.length) / limit),
      hasMore ? page + 1 : page,
    );

  return {
    reportName:
      typeof payloadRecord?.reportName === "string"
        ? payloadRecord.reportName
        : undefined,
    columns: resolvedColumns,
    rows,
    pagination: {
      page,
      limit:
        getNumber([
          paginationRecord.limit,
          paginationRecord.pageSize,
          paginationRecord.perPage,
        ]) ?? limit,
      totalRecords,
      totalPages,
    },
  };
};

export const reportMasterService = {
  async getAll(params?: ReportMasterListParams) {
    const response = await reportMasterApi.getAll(params);
    return response.data;
  },

  async getById(id: string) {
    const response = await reportMasterApi.getById(id);
    return response.data;
  },

  async create(data: ReportMasterPayload) {
    const response = await reportMasterApi.create(data);
    return response.data;
  },

  async update(id: string, data: UpdateReportMasterPayload) {
    const response = await reportMasterApi.update(id, data);
    return response.data;
  },

  async deactivate(id: string) {
    const response = await reportMasterApi.deactivate(id);
    return response.data;
  },

  async generate(data: GenerateReportPayload) {
    const response = await reportMasterApi.generate(data);
    const body = response.data;
    const payload = isRecord(body) && "data" in body ? body.data : body;
    const reportId = isRecord(payload)
      ? payload.reportId ?? payload.id
      : isRecord(body)
        ? body.reportId
        : undefined;

    if (typeof reportId !== "string" || reportId.length === 0) {
      throw new Error("The generate response did not contain a report ID.");
    }
    return reportId;
  },

  async getPreview(reportId: string, page: number, limit: number) {
    const response = await reportMasterApi.getPreview(reportId, page, limit);
    return normalizePreview(response.data, page, limit);
  },

  export(reportId: string, format: ReportFormat) {
    return reportMasterApi.export(reportId, format);
  },
};

export const getReportMasterErrorMessage = (
  error: unknown,
  fallback: string,
) => {
  if (typeof error === "string") return error;

  if (error && typeof error === "object") {
    const response = (error as { response?: unknown }).response;
    const responseData =
      response && typeof response === "object"
        ? (response as { data?: unknown }).data
        : undefined;

    if (typeof responseData === "string") return responseData;
    if (
      responseData &&
      typeof responseData === "object" &&
      "message" in responseData &&
      typeof responseData.message === "string"
    ) {
      return responseData.message;
    }

    const message = (error as { message?: unknown }).message;
    if (typeof message === "string") return message;
  }

  return fallback;
};