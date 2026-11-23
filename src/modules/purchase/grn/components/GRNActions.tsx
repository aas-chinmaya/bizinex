"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import { useChangeGRNStatusMutation } from "../services/grnApi";
import {
  GRN_ALLOWED_ACTIONS,
  GRN_EDITABLE,
  type GRN,
  type GRNAction,
} from "../types/grn.types";
import { getApiError } from "../utils/grn.utils";

const LABEL: Record<GRNAction, string> = {
  SUBMIT: "Submit for approval",
  APPROVE: "Approve",
  REJECT: "Reject",
  CANCEL: "Cancel GRN",
};

// same classes as the PO detail page
const dangerOutline =
  "border-red-300 text-red-700 hover:!border-red-300 hover:!bg-red-50 hover:!text-red-700";

const linkOutlineSm =
  "inline-flex h-9 items-center justify-center rounded-lg border border-gray-300 bg-white px-3 text-sm font-medium text-gray-900 transition-all duration-200 hover:border-primary hover:bg-primary/5 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary/30";

const textareaClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none";

// per-action button look
const VARIANT: Record<GRNAction, "outline" | "primary"> = {
  CANCEL: "outline",
  REJECT: "outline",
  SUBMIT: "primary",
  APPROVE: "primary",
};

const CLASS: Record<GRNAction, string> = {
  CANCEL: dangerOutline,
  REJECT: dangerOutline,
  SUBMIT: "",
  APPROVE: "bg-emerald-600 hover:bg-emerald-700",
};

// same order as the PO page: Cancel, Reject, Edit, Submit, Approve
const ORDER: GRNAction[] = ["CANCEL", "REJECT", "SUBMIT", "APPROVE"];

export default function GRNActions({ grn }: { grn: GRN }) {
  const [changeStatus, { isLoading }] = useChangeGRNStatusMutation();
  const [error, setError] = useState("");

  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState("");

  const [cancelOpen, setCancelOpen] = useState(false);

  const actions = GRN_ALLOWED_ACTIONS[grn.grnStatus];
  const canEdit = GRN_EDITABLE.includes(grn.grnStatus);

  const run = async (action: GRNAction, reasonText?: string) => {
    setError("");
    try {
      await changeStatus({ id: grn.id, data: { action, reason: reasonText } }).unwrap();
      setRejectOpen(false);
      setCancelOpen(false);
      setReason("");
    } catch (e) {
      setError(getApiError(e));
    }
  };

  const onClick = (a: GRNAction) => {
    if (a === "REJECT") return setRejectOpen(true); // reason is mandatory
    if (a === "CANCEL") return setCancelOpen(true); // confirm in modal
    run(a);
  };

  if (!actions.length && !canEdit) return null;

  const before = ORDER.filter((a) => actions.includes(a) && (a === "CANCEL" || a === "REJECT"));
  const after = ORDER.filter((a) => actions.includes(a) && (a === "SUBMIT" || a === "APPROVE"));

  const renderBtn = (a: GRNAction) => (
    <Button
      key={a}
      type="button"
      size="sm"
      variant={VARIANT[a]}
      disabled={isLoading}
      onClick={() => onClick(a)}
      className={CLASS[a]}
    >
      {LABEL[a]}
    </Button>
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        {before.map(renderBtn)}

        {canEdit && (
          <Link href={`/purchase/grn/edit?id=${grn.id}`} className={linkOutlineSm}>
            Edit
          </Link>
        )}

        {after.map(renderBtn)}
      </div>

      {error && !cancelOpen && !rejectOpen && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {/* Cancel GRN modal */}
      <Modal
        open={cancelOpen}
        onOpenChange={(open) => {
          setCancelOpen(open);
          if (!open) setError("");
        }}
      >
        <ModalContent>
          <ModalHeader className="pr-14">
            <ModalTitle>Cancel {grn.grnNumber}</ModalTitle>
            <ModalDescription>
              Are you sure you want to cancel this GRN? This cannot be undone.
            </ModalDescription>
          </ModalHeader>

          {error && (
            <ModalBody>
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {error}
              </div>
            </ModalBody>
          )}

          <ModalFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isLoading}
              onClick={() => setCancelOpen(false)}
            >
              Keep GRN
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={isLoading}
              onClick={() => run("CANCEL")}
            >
              {isLoading ? "Cancelling…" : "Cancel GRN"}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Reject GRN modal */}
      <Modal
        open={rejectOpen}
        onOpenChange={(open) => {
          setRejectOpen(open);
          if (!open) {
            setReason("");
            setError("");
          }
        }}
      >
        <ModalContent>
          <ModalHeader className="pr-14">
            <ModalTitle>Reject {grn.grnNumber}</ModalTitle>
            <ModalDescription>
              The creator will see this reason and can revise and resubmit.
            </ModalDescription>
          </ModalHeader>

          <ModalBody className="space-y-3">
            {error && (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {error}
              </div>
            )}
            <textarea
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Reason for rejection"
              className={textareaClass}
            />
          </ModalBody>

          <ModalFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isLoading}
              onClick={() => {
                setRejectOpen(false);
                setReason("");
                setError("");
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={!reason.trim() || isLoading}
              onClick={() => run("REJECT", reason.trim())}
            >
              {isLoading ? "Rejecting…" : "Reject GRN"}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}