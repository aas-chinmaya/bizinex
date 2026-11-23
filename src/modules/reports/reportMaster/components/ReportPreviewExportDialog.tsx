"use client";

import { useState } from "react";

import {
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import { notify } from "@/lib/toast";
import {
  getReportMasterErrorMessage,
  reportMasterService,
} from "../services/report.services";
import type { ReportFormat } from "../types/Reportmaster.types";

interface Props {
  open: boolean;
  reportId: string;
  onOpenChange: (open: boolean) => void;
}

const getFilename = (
  header: string | undefined,
  reportId: string,
  format: ReportFormat,
) => {
  const filename = header?.match(/filename\*?=(?:UTF-8'')?("?)([^";]+)\1/i)?.[2];
  if (!filename) {
    return `report-${reportId}.${format === "EXCEL" ? "xlsx" : "pdf"}`;
  }

  try {
    return decodeURIComponent(filename);
  } catch {
    return filename;
  }
};

export default function ReportPreviewExportDialog({
  open,
  reportId,
  onOpenChange,
}: Props) {
  const [exportingFormat, setExportingFormat] = useState<ReportFormat | null>(
    null,
  );

  const handleExport = async (format: ReportFormat) => {
    setExportingFormat(format);
    try {
      const response = await reportMasterService.export(reportId, format);
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = getFilename(
        response.headers["content-disposition"],
        reportId,
        format,
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      onOpenChange(false);
    } catch (error) {
      notify.error(
        getReportMasterErrorMessage(error, "Could not export the report."),
      );
    } finally {
      setExportingFormat(null);
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={(nextOpen) => {
        if (exportingFormat === null) onOpenChange(nextOpen);
      }}
    >
      <ModalContent>
        <ModalHeader>
          <ModalTitle>Export report</ModalTitle>
          <ModalDescription>Choose a format for your download.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => void handleExport("PDF")}
              disabled={exportingFormat !== null}
              className="rounded-lg border border-slate-200 p-4 text-left transition hover:border-primary hover:bg-blue-50 disabled:opacity-50"
            >
              <span className="block font-semibold text-slate-900">
                {exportingFormat === "PDF" ? "Preparing PDF..." : "PDF"}
              </span>
              <span className="mt-1 block text-sm text-slate-500">
                Portable document
              </span>
            </button>
            <button
              type="button"
              onClick={() => void handleExport("EXCEL")}
              disabled={exportingFormat !== null}
              className="rounded-lg border border-slate-200 p-4 text-left transition hover:border-primary hover:bg-blue-50 disabled:opacity-50"
            >
              <span className="block font-semibold text-slate-900">
                {exportingFormat === "EXCEL" ? "Preparing Excel..." : "Excel"}
              </span>
              <span className="mt-1 block text-sm text-slate-500">
                Spreadsheet
              </span>
            </button>
          </div>
        </ModalBody>
        <ModalFooter>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            disabled={exportingFormat !== null}
            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm disabled:opacity-50"
          >
            Cancel
          </button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
