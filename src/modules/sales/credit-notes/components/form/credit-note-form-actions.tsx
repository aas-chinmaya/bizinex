"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, FilePlus2, LoaderCircle } from "lucide-react";

interface CreditNoteFormActionsProps {
  showCreate: boolean;
  isSubmitting: boolean;
  /** Form is valid (Zod + RHF). Create stays disabled until true. */
  isValid: boolean;
  canContinue: boolean;
  onContinue: () => void;
  onBack?: () => void;
}

export function CreditNoteFormActions({
  showCreate,
  isSubmitting,
  isValid,
  canContinue,
  onContinue,
  onBack,
}: CreditNoteFormActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {onBack ? (
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={onBack}
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back
        </Button>
      ) : null}
      {showCreate ? (
        <Button type="submit" disabled={isSubmitting || !isValid}>
          {isSubmitting ? (
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          ) : (
            <FilePlus2 aria-hidden="true" className="size-4" />
          )}
          {isSubmitting ? "Creating…" : "Create credit note"}
        </Button>
      ) : (
        <Button type="button" disabled={!canContinue} onClick={onContinue}>
          Next
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      )}
    </div>
  );
}
