"use client";

import type { FormEvent } from "react";

import {
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import type { ReportMaster } from "../types/Reportmaster.types";

interface Props {
  report: ReportMaster | null;
  fromDate: string;
  toDate: string;
  error: string | null;
  generating: boolean;
  onFromDateChange: (value: string) => void;
  onToDateChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export default function GenerateReportModal({
  report,
  fromDate,
  toDate,
  error,
  generating,
  onFromDateChange,
  onToDateChange,
  onClose,
  onSubmit,
}: Props) {
  return (
    <Modal
      open={Boolean(report)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <ModalContent>
        <form onSubmit={onSubmit}>
          <ModalHeader>
            <ModalTitle>Generate report</ModalTitle>
            <ModalDescription>
              Select a date range for {report?.name}.
            </ModalDescription>
          </ModalHeader>
          <ModalBody>
            {error && (
              <p role="alert" className="mb-4 text-sm text-red-600">
                {error}
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1 text-sm font-medium">
                <span>From date</span>
                <input
                  type="date"
                  required
                  value={fromDate}
                  max={toDate || undefined}
                  onChange={(event) => onFromDateChange(event.target.value)}
                  className="w-full rounded-md border border-gray-300 bg-surface px-3 py-2"
                />
              </label>
              <label className="space-y-1 text-sm font-medium">
                <span>To date</span>
                <input
                  type="date"
                  required
                  value={toDate}
                  min={fromDate || undefined}
                  onChange={(event) => onToDateChange(event.target.value)}
                  className="w-full rounded-md border border-gray-300 bg-surface px-3 py-2"
                />
              </label>
            </div>
          </ModalBody>
          <ModalFooter>
            <button
              type="button"
              onClick={onClose}
              disabled={generating}
              className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={generating || !fromDate || !toDate}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {generating ? "Generating..." : "Generate"}
            </button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
