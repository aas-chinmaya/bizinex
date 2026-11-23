"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText, Send } from "lucide-react";

interface DeliveryChallanFormActionsProps {
  isSubmitting?: boolean;
  isFinalized?: boolean;
  mode?: "create" | "edit";
  /** Which action is in progress (for button labels) */
  submittingAction?: "draft" | "issue" | null;
  onCancel?: () => void;
  onReset?: () => void;
  /** Explicit draft submit (create/update as DRAFT) */
  onSaveDraft?: () => void;
  /** Create/update then issue (DRAFT → ISSUED) */
  onSaveAndIssue?: () => void;
}

/**
 * Sticky action bar aligned with backend flow:
 * - Create always starts as DRAFT
 * - Issue is a separate transition (DRAFT → ISSUED)
 */
export function DeliveryChallanFormActions({
  isSubmitting = false,
  isFinalized = false,
  mode = "create",
  submittingAction = null,
  onCancel,
  onReset,
  onSaveDraft,
  onSaveAndIssue,
}: DeliveryChallanFormActionsProps) {
  const draftLabel =
    submittingAction === "draft"
      ? mode === "edit"
        ? "Updating…"
        : "Saving draft…"
      : mode === "edit"
        ? "Update draft"
        : "Save as draft";

  const issueLabel =
    submittingAction === "issue"
      ? mode === "edit"
        ? "Updating & issuing…"
        : "Creating & issuing…"
      : mode === "edit"
        ? "Update & issue"
        : "Save & issue";

  return (
    <div className="sticky bottom-0 z-10 rounded-md border border-slate-200 bg-white/95 px-3 py-3 shadow-sm backdrop-blur sm:px-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          {onCancel ? (
            <Button
              type="button"
              variant="ghost"
              disabled={isSubmitting}
              onClick={onCancel}
              className="gap-1.5 text-slate-600"
            >
              <ArrowLeft className="size-4" />
              Back
            </Button>
          ) : null}
          {!isFinalized && mode === "create" && onReset ? (
            <Button
              type="button"
              variant="ghost"
              disabled={isSubmitting}
              onClick={onReset}
              className="text-slate-500"
            >
              Reset
            </Button>
          ) : null}
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
          {!isFinalized ? (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={onSaveDraft}
                className="w-full gap-1.5 sm:w-auto"
              >
                <FileText className="size-4" />
                {draftLabel}
              </Button>
              <Button
                type="button"
                disabled={isSubmitting}
                onClick={onSaveAndIssue}
                className="w-full gap-1.5 sm:w-auto"
              >
                <Send className="size-4" />
                {issueLabel}
              </Button>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              This challan is locked and cannot be edited.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
