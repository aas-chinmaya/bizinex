"use client";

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
  submitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function ReportMasterDeactivateDialog({
  report,
  submitting,
  onClose,
  onConfirm,
}: Props) {
  return (
    <Modal
      open={Boolean(report)}
      onOpenChange={(open) => {
        if (!open && !submitting) onClose();
      }}
    >
      <ModalContent>
        <ModalHeader>
          <ModalTitle>Deactivate report?</ModalTitle>
          <ModalDescription>
            This report will no longer be available to users. You can activate
            it again later.
          </ModalDescription>
        </ModalHeader>
        <ModalBody>
          <div className="rounded-md bg-secondary p-3">
            <p className="text-sm font-medium text-[var(--text)]">
              {report?.name}
            </p>
            <p className="mt-1 font-mono text-xs text-[var(--muted)]">
              Report key: {report?.reportKey}
            </p>
          </div>
        </ModalBody>
        <ModalFooter>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={submitting}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {submitting ? "Deactivating..." : "Deactivate"}
          </button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
