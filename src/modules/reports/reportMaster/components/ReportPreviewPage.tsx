"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, FileBarChart2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

import Pagination from "@/components/data-table/Pagination";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  clearReportPreview,
  fetchReportPreview,
} from "../store/Reportmaster.slice";
import ReportPreviewExportDialog from "./ReportPreviewExportDialog";
import ReportPreviewGrid from "./ReportPreviewGrid";

const PREVIEW_PAGE_SIZE = 50;

export default function ReportPreviewPage() {
  const { id: reportId } = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const preview = useAppSelector((state) => state.reportMaster.preview);
  const status = useAppSelector((state) => state.reportMaster.previewStatus);
  const error = useAppSelector((state) => state.reportMaster.previewError);
  const generatedReports = useAppSelector(
    (state) => state.reportMaster.generatedReports,
  );
  const [page, setPage] = useState(1);
  const [exportOpen, setExportOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const generatedReport = Object.values(generatedReports).find(
    (report) => report.reportId === reportId,
  );
  const expiresAt = generatedReport?.expiresAt;
  const expiredByTime = expiresAt !== undefined && expiresAt <= now;
  const expiredByError = status === "failed" && /expir/i.test(error ?? "");
  const isExpired = expiredByTime || expiredByError;
  const remainingSeconds =
    expiresAt === undefined
      ? null
      : Math.max(0, Math.ceil((expiresAt - now) / 1000));

  useEffect(() => {
    void dispatch(
      fetchReportPreview({
        reportId,
        page,
        limit: PREVIEW_PAGE_SIZE,
      }),
    );
  }, [dispatch, page, reportId]);

  useEffect(
    () => () => {
      dispatch(clearReportPreview());
    },
    [dispatch],
  );

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const retry = () => {
    void dispatch(
      fetchReportPreview({
        reportId,
        page,
        limit: PREVIEW_PAGE_SIZE,
      }),
    );
  };

  const totalPages = Math.max(page, preview?.pagination.totalPages ?? page);

  return (
    <main className="space-y-6 p-4 sm:p-6">
      <header className="flex flex-col gap-5 rounded-2xl border bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-blue-50 p-3 text-primary">
            <FileBarChart2 aria-hidden="true" className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Report preview</p>
            <h1 className="mt-1 text-xl font-semibold text-slate-900">
              {preview?.reportName ?? "Generated report"}
            </h1>
            <p className="mt-1 text-xs text-slate-500">ID: {reportId}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 sm:justify-end">
          <button
            type="button"
            onClick={() => router.push("/reports/report-master")}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to reports
          </button>
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            disabled={status !== "succeeded" || isExpired}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Export
          </button>
        </div>
      </header>

      <section aria-label="Report data" className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-semibold text-slate-900">Report data</h2>
            <p className="text-sm text-slate-500">
              {preview && preview.pagination.totalRecords !== undefined
                ? `${preview.pagination.totalRecords.toLocaleString()} records`
                : "Report records"}
            </p>
          </div>
          {preview && totalPages > 1 && (
            <p className="text-sm text-slate-500">
              Page {preview.pagination.page} of {totalPages}
            </p>
          )}
        </div>

        {!isExpired && status === "loading" && (
          <div className="rounded-xl border bg-white p-12 text-center text-sm text-slate-500">
            Loading report data...
          </div>
        )}

        {isExpired && (
          <div
            role="status"
            className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center"
          >
            <p className="font-semibold text-slate-800">
              This report preview has expired.
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Reports are available for 15 minutes after generation. Generate it
              again to create a fresh preview.
            </p>
            <button
              type="button"
              onClick={() => router.push("/reports/report-master")}
              className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90"
            >
              Back to all reports
            </button>
          </div>
        )}

        {!isExpired && status === "failed" && (
          <div className="rounded-xl border bg-white p-8 text-center">
            <p role="alert" className="text-sm text-slate-700">
              {error ?? "Could not load the report preview."}
            </p>
            <button
              type="button"
              onClick={retry}
              className="mt-3 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Try again
            </button>
          </div>
        )}

        {!isExpired && status === "succeeded" && preview && (
          <>
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-900"
            >
              <span>
                This report will expire 15 minutes after generation. Export it
                before then.
              </span>
              {remainingSeconds !== null && (
                <span className="font-medium tabular-nums">
                  Time remaining: {Math.floor(remainingSeconds / 60)}:
                  {String(remainingSeconds % 60).padStart(2, "0")}
                </span>
              )}
            </div>
            <ReportPreviewGrid preview={preview} />
            {totalPages > 1 && (
              <div className="rounded-xl border bg-white">
                <Pagination
                  page={preview.pagination.page}
                  totalPages={totalPages}
                  totalRecords={preview.pagination.totalRecords}
                  pageSize={PREVIEW_PAGE_SIZE}
                  onPageChange={setPage}
                />
              </div>
            )}
          </>
        )}
      </section>

      <ReportPreviewExportDialog
        open={exportOpen}
        reportId={reportId}
        onOpenChange={setExportOpen}
      />
    </main>
  );
}
