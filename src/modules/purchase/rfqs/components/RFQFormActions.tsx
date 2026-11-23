
"use client";

import { Button } from "@/components/ui/button";

interface RFQFormActionsProps {
  isCreating: boolean;
  isLoadingRequests: boolean;
  isLoadingVendors: boolean;
  isLoadingRequestDetails: boolean;
  hasPurchaseRequest: boolean;
  hasSelectedVendors: boolean;
  onCancel: () => void;
}

export default function RFQFormActions({
  isCreating,
  isLoadingRequests,
  isLoadingVendors,
  isLoadingRequestDetails,
  hasPurchaseRequest,
  hasSelectedVendors,
  onCancel,
}: RFQFormActionsProps) {
  const isDisabled =
    isCreating ||
    isLoadingRequests ||
    isLoadingVendors ||
    isLoadingRequestDetails;

  return (
    <div className="flex justify-end gap-3">
      <Button
        type="button"
        variant="outline"
        disabled={isCreating}
        onClick={onCancel}
      >
        Cancel
      </Button>

      <Button
        type="submit"
        disabled={
          isDisabled || !hasPurchaseRequest || !hasSelectedVendors
        }
      >
        {isCreating ? "Creating RFQ..." : "Create RFQ"}
      </Button>
    </div>
  );
}
