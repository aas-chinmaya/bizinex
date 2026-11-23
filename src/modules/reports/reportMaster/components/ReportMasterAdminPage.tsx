"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { notify } from "@/lib/toast";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { getReportMasterErrorMessage } from "../services/report.services";
import {
  createReportMaster,
  deactivateReportMaster,
  fetchAllReportMasters,
  fetchReportMasters,
  setCategory,
  setSearch,
  setStatus,
  updateReportMaster,
} from "../store/Reportmaster.slice";
import type { ReportMaster, ReportMasterPayload } from "../types/Reportmaster.types";
import ReportMasterAdminView from "./ReportMasterAdminView";

const PAGE_SIZE = 10;

export default function ReportMasterAdminPage() {
  const dispatch = useAppDispatch();
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ReportMaster | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [reportToDeactivate, setReportToDeactivate] =
    useState<ReportMaster | null>(null);

  const search = useAppSelector((state) => state.reportMaster.search);
  const category = useAppSelector((state) => state.reportMaster.category);
  const status = useAppSelector((state) => state.reportMaster.status);
  const reports = useAppSelector((state) => state.reportMaster.reports);
  const allReports = useAppSelector((state) => state.reportMaster.allReports);
  const listStatus = useAppSelector((state) => state.reportMaster.listStatus);
  const listError = useAppSelector((state) => state.reportMaster.error);
  const reportCount = useAppSelector((state) => state.reportMaster.count);
  const saving = useAppSelector((state) => state.reportMaster.saving);
  const deactivating = useAppSelector(
    (state) => state.reportMaster.deactivating,
  );

  useEffect(() => {
    const timer = setTimeout(() => dispatch(setSearch(searchInput.trim())), 350);
    return () => clearTimeout(timer);
  }, [dispatch, searchInput]);

  useEffect(() => setPage(1), [search, category, status]);

  const params = useMemo(
    () => ({
      search: search || undefined,
      category: category || undefined,
      isActive: status === "all" ? undefined : status === "active",
    }),
    [category, search, status],
  );

  useEffect(() => {
    void dispatch(fetchReportMasters(params));
  }, [dispatch, params]);

  useEffect(() => {
    void dispatch(fetchAllReportMasters());
  }, [dispatch]);

  const categories = useMemo(
    () => Array.from(new Set(allReports.map((report) => report.category))).sort(),
    [allReports],
  );
  const totalPages = Math.max(1, Math.ceil(reports.length / PAGE_SIZE));
  const pagedReports = useMemo(
    () => reports.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [page, reports],
  );
  const hasFilters = Boolean(search || category || status !== "all");

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const openCreate = useCallback(() => {
    setEditing(null);
    setFormError(null);
    setFormOpen(true);
  }, []);

  const openEdit = useCallback((report: ReportMaster) => {
    setEditing(report);
    setFormError(null);
    setFormOpen(true);
  }, []);

  const handleSubmit = async (payload: ReportMasterPayload) => {
    setFormError(null);
    try {
      if (editing) {
        await dispatch(
          updateReportMaster({ id: editing.id, data: payload }),
        ).unwrap();
        notify.success("Report updated.");
      } else {
        await dispatch(createReportMaster(payload)).unwrap();
        notify.success("Report added.");
      }

      void dispatch(fetchReportMasters(params));
      void dispatch(fetchAllReportMasters());
      setFormOpen(false);
      setEditing(null);
    } catch (error) {
      setFormError(
        getReportMasterErrorMessage(error, "Could not save the report. Try again."),
      );
    }
  };

  const handleToggleActive = useCallback(
    async (report: ReportMaster) => {
      if (report.isActive) {
        setReportToDeactivate(report);
        return;
      }

      try {
        await dispatch(
          updateReportMaster({ id: report.id, data: { isActive: true } }),
        ).unwrap();
        notify.success(`${report.name} activated.`);
        void dispatch(fetchReportMasters(params));
        void dispatch(fetchAllReportMasters());
      } catch (error) {
        notify.error(
          getReportMasterErrorMessage(error, "Could not activate the report."),
        );
      }
    },
    [dispatch, params],
  );

  const confirmDeactivation = async () => {
    if (!reportToDeactivate) return;
    try {
      await dispatch(deactivateReportMaster(reportToDeactivate.id)).unwrap();
      notify.success(`${reportToDeactivate.name} deactivated.`);
      void dispatch(fetchReportMasters(params));
      void dispatch(fetchAllReportMasters());
      setReportToDeactivate(null);
    } catch (error) {
      notify.error(
        getReportMasterErrorMessage(error, "Could not deactivate the report."),
      );
    }
  };

  const retry = () => {
    void dispatch(fetchReportMasters(params));
    void dispatch(fetchAllReportMasters());
  };

  return (
    <ReportMasterAdminView
      searchInput={searchInput}
      onSearchChange={setSearchInput}
      category={category}
      categories={categories}
      onCategoryChange={(value) => dispatch(setCategory(value))}
      status={status}
      onStatusChange={(value) => dispatch(setStatus(value))}
      reports={pagedReports}
      page={page}
      totalPages={totalPages}
      total={reportCount || reports.length}
      loading={listStatus === "loading"}
      error={listStatus === "failed" ? listError : null}
      hasFilters={hasFilters}
      formOpen={formOpen}
      editing={editing}
      saving={saving}
      formError={formError}
      reportToDeactivate={reportToDeactivate}
      deactivating={deactivating}
      onAdd={openCreate}
      onEdit={openEdit}
      onToggleActive={handleToggleActive}
      onPageChange={setPage}
      onRetry={retry}
      onCloseForm={() => {
        setFormOpen(false);
        setEditing(null);
      }}
      onSubmit={handleSubmit}
      onCloseDeactivate={() => setReportToDeactivate(null)}
      onConfirmDeactivate={confirmDeactivation}
    />
  );
}
