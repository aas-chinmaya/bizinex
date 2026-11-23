"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";

import { Input } from "@/components/ui/input";
import { notify } from "@/lib/toast";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import Pagination from "./Pagination";
import {
  clearReportGeneration,
  fetchReportMasters,
  generateReport,
  trackGeneratedReport,
} from "../store/Reportmaster.slice";
import {
  getReportMasterErrorMessage,
} from "../services/report.services";
import type { ReportMaster } from "../types/Reportmaster.types";
import GenerateReportModal from "./GenerateReportModal";

const PAGE_SIZE = 10;

export default function ReportUserPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const reports = useAppSelector((state) => state.reportMaster.reports);
  const status = useAppSelector((state) => state.reportMaster.listStatus);
  const error = useAppSelector((state) => state.reportMaster.error);
  const generating = useAppSelector((state) => state.reportMaster.generating);
  const generateError = useAppSelector(
    (state) => state.reportMaster.generateError,
  );
  const generatedReports = useAppSelector(
    (state) => state.reportMaster.generatedReports,
  );

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [now, setNow] = useState(() => Date.now());
  const [selectedReport, setSelectedReport] = useState<ReportMaster | null>(
    null,
  );
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  useEffect(() => {
    void dispatch(fetchReportMasters({ isActive: true }));
  }, [dispatch]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const activeReports = useMemo(
    () => reports.filter((report) => report.isActive),
    [reports],
  );
  const categories = useMemo(
    () => Array.from(new Set(activeReports.map((report) => report.category))).sort(),
    [activeReports],
  );
  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase();
    return activeReports.filter((report) => {
      const matchesCategory = !category || report.category === category;
      const matchesSearch =
        !query ||
        report.name.toLowerCase().includes(query) ||
        report.reportKey.toLowerCase().includes(query) ||
        report.category.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [activeReports, category, search]);

  const totalPages = Math.max(1, Math.ceil(filteredReports.length / PAGE_SIZE));
  const pagedReports = useMemo(
    () => filteredReports.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filteredReports, page],
  );

  useEffect(() => setPage(1), [search, category]);
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const openGenerate = (report: ReportMaster) => {
    setSelectedReport(report);
    setFromDate("");
    setToDate("");
    dispatch(clearReportGeneration());
  };

  const closeGenerate = () => {
    if (generating) return;
    setSelectedReport(null);
    dispatch(clearReportGeneration());
  };

  const handleGenerate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedReport || !fromDate || !toDate) return;
    if (fromDate > toDate) {
      notify.error("From date must be on or before the to date.");
      return;
    }

    try {
      const reportId = await dispatch(
        generateReport({
          reportKey: selectedReport.reportKey,
          filters: { fromDate, toDate },
        }),
      ).unwrap();
      dispatch(
        trackGeneratedReport({
          reportKey: selectedReport.reportKey,
          reportId,
          expiresAt: Date.now() + 15 * 60 * 1000,
        }),
      );
      setSelectedReport(null);
      router.push(`/reports/${encodeURIComponent(reportId)}/preview`);
    } catch (generateFailure) {
      notify.error(
        getReportMasterErrorMessage(
          generateFailure,
          "Could not generate the report.",
        ),
      );
    }
  };

  return (
    <main className="space-y-5 p-4 sm:p-6">
      <header className="rounded-2xl border bg-white p-5 shadow-sm sm:p-6">
        <p className="text-sm font-medium text-primary">REPORT CENTER</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">Reports</h1>
        <p className="mt-1 text-sm text-slate-500">
          Search the available reports, choose a category, and generate the
          report you need.
        </p>
      </header>

      <section className="space-y-4 rounded-2xl border bg-white p-4 shadow-sm sm:p-5">
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search reports"
            aria-label="Search reports"
            className="bg-surface pl-9"
          />
        </div>

        {status === "failed" ? (
          <div className="rounded-xl border border-red-100 bg-red-50 p-8 text-center">
            <p role="alert" className="text-sm text-red-700">
              {error ?? "Could not load reports."}
            </p>
            <button
              type="button"
              onClick={() => void dispatch(fetchReportMasters({ isActive: true }))}
              className="mt-3 rounded-md border border-red-200 bg-white px-3 py-1.5 text-sm text-red-700 hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border">
            <div
              role="group"
              aria-label="Filter reports by category"
              className="flex gap-2 overflow-x-auto border-b bg-slate-50/70 px-4 pt-2"
            >
              {[{ value: "", label: "All categories" }, ...categories.map((value) => ({
                value,
                label: value,
              }))].map((tab) => (
                <button
                  key={tab.value || "all"}
                  type="button"
                  aria-pressed={category === tab.value}
                  onClick={() => setCategory(tab.value)}
                  className={`shrink-0 border-b-2 px-3 py-3 text-sm font-medium transition ${
                    category === tab.value
                      ? "border-primary text-primary"
                      : "border-transparent text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="w-20 px-5 py-3">No.</th>
                    <th scope="col" className="px-5 py-3">Report name</th>
                    <th scope="col" className="px-5 py-3">Category</th>
                    <th scope="col" className="w-56 px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {status === "loading" ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-10 text-center text-slate-500">
                        Loading reports...
                      </td>
                    </tr>
                  ) : pagedReports.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-10 text-center text-slate-500">
                        {search || category
                          ? "No reports match your search."
                          : "No reports are available yet."}
                      </td>
                    </tr>
                  ) : (
                    pagedReports.map((report, index) => {
                      const generated = generatedReports[report.reportKey];
                      const remaining = generated
                        ? Math.max(
                            0,
                            Math.ceil((generated.expiresAt - now) / 1000),
                          )
                        : 0;
                      const isCoolingDown = remaining > 0;
                      const countdown = `${Math.floor(remaining / 60)}:${String(
                        remaining % 60,
                      ).padStart(2, "0")}`;

                      return (
                        <tr
                          key={report.id}
                          className="transition-colors hover:bg-blue-50/50"
                        >
                          <td className="px-5 py-4 text-slate-500">
                            {(page - 1) * PAGE_SIZE + index + 1}
                          </td>
                          <td className="px-5 py-4 font-medium text-slate-900">
                            {report.name}
                          </td>
                          <td className="px-5 py-4">
                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                              {report.category}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => openGenerate(report)}
                                disabled={isCoolingDown}
                                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
                              >
                                {isCoolingDown
                                  ? `Generate (${countdown})`
                                  : "Generate"}
                              </button>
                              {isCoolingDown && generated && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    router.push(
                                      `/reports/${encodeURIComponent(generated.reportId)}/preview`,
                                    )
                                  }
                                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                                >
                                  Preview
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {status === "succeeded" && filteredReports.length > 0 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            total={filteredReports.length}
            onPageChange={setPage}
          />
        )}
      </section>

      <GenerateReportModal
        report={selectedReport}
        fromDate={fromDate}
        toDate={toDate}
        error={generateError}
        generating={generating}
        onFromDateChange={setFromDate}
        onToDateChange={setToDate}
        onClose={closeGenerate}
        onSubmit={handleGenerate}
      />
    </main>
  );
}
