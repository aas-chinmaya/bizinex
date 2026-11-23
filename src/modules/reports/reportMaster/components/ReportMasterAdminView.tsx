"use client";

import { Plus, Search } from "lucide-react";

import { DataTable } from "@/components/data-table/DataTable";
import FilterDropdown from "./Filterdropdown";
import { Input } from "@/components/ui/input";
import Pagination from "./Pagination";
import type {
  ReportMaster,
  ReportMasterPayload,
} from "../types/Reportmaster.types";
import type { ReportStatusFilter } from "../store/Reportmaster.slice";
import { getReportMasterColumns } from "./Reportmaster.columns";
import ReportMasterDeactivateDialog from "./ReportMasterDeactivateDialog";
import ReportMasterForm from "./Reportmasterform";

interface Props {
  searchInput: string;
  onSearchChange: (value: string) => void;
  category: string;
  categories: string[];
  onCategoryChange: (value: string) => void;
  status: ReportStatusFilter;
  onStatusChange: (value: ReportStatusFilter) => void;
  reports: ReportMaster[];
  page: number;
  totalPages: number;
  total: number;
  loading: boolean;
  error: string | null;
  hasFilters: boolean;
  formOpen: boolean;
  editing: ReportMaster | null;
  saving: boolean;
  formError: string | null;
  reportToDeactivate: ReportMaster | null;
  deactivating: boolean;
  onAdd: () => void;
  onEdit: (report: ReportMaster) => void;
  onToggleActive: (report: ReportMaster) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onCloseForm: () => void;
  onSubmit: (payload: ReportMasterPayload) => void;
  onCloseDeactivate: () => void;
  onConfirmDeactivate: () => void;
}

export default function ReportMasterAdminView({
  searchInput,
  onSearchChange,
  category,
  categories,
  onCategoryChange,
  status,
  onStatusChange,
  reports,
  page,
  totalPages,
  total,
  loading,
  error,
  hasFilters,
  formOpen,
  editing,
  saving,
  formError,
  reportToDeactivate,
  deactivating,
  onAdd,
  onEdit,
  onToggleActive,
  onPageChange,
  onRetry,
  onCloseForm,
  onSubmit,
  onCloseDeactivate,
  onConfirmDeactivate,
}: Props) {
  const columns = getReportMasterColumns({ onEdit, onToggleActive });

  return (
    <main className="space-y-5 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-white p-5 shadow-sm">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Report master</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage report definitions, categories, and export formats.
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Add report
        </button>
      </header>

      <section className="space-y-4 rounded-2xl border bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={searchInput}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search reports by name, key, or category"
              aria-label="Search reports"
              className="bg-surface pl-9"
            />
          </div>
          <FilterDropdown
            label="category"
            value={category}
            onChange={onCategoryChange}
            options={[
              { value: "", label: "All categories" },
              ...categories.map((value) => ({ value, label: value })),
            ]}
          />
          <FilterDropdown
            label="status"
            value={status}
            onChange={(value) => onStatusChange(value as ReportStatusFilter)}
            options={[
              { value: "all", label: "All statuses" },
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ]}
          />
        </div>

        {error ? (
          <div className="rounded-xl border border-red-100 bg-red-50 p-8 text-center">
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 rounded-md border border-red-200 bg-white px-3 py-1.5 text-sm text-red-700 hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={reports}
            loading={loading}
            page={page}
            pageSize={10}
            emptyMessage={
              hasFilters
                ? "No reports match these filters."
                : "No reports yet. Add the first one to get started."
            }
          />
        )}

        {!loading && !error && reports.length > 0 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            onPageChange={onPageChange}
          />
        )}
      </section>

      <ReportMasterForm
        open={formOpen}
        report={editing}
        categories={categories}
        submitting={saving}
        serverError={formError}
        onClose={onCloseForm}
        onSubmit={onSubmit}
      />
      <ReportMasterDeactivateDialog
        report={reportToDeactivate}
        submitting={deactivating}
        onClose={onCloseDeactivate}
        onConfirm={onConfirmDeactivate}
      />
    </main>
  );
}
