import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalTitle,
} from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import type { PurchaseRequest } from "../types/purchaseRequest.types";

interface Props {
  request: PurchaseRequest | null;
  isCancelling: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export default function CancelPurchaseRequestModal({
  request,
  isCancelling,
  onConfirm,
  onClose,
}: Props) {
  return (
    <Modal
      open={!!request}
      onOpenChange={(open) => {
        if (!open && !isCancelling) onClose();
      }}
    >
      <ModalContent>
        <ModalHeader>
          <ModalTitle>Cancel purchase request?</ModalTitle>
        </ModalHeader>

        <ModalBody>
          <p className="text-sm text-muted">
            <strong>{request?.prNo}</strong> will be marked as cancelled and can
            no longer be submitted or approved.
          </p>
        </ModalBody>

        <ModalFooter>
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={onConfirm}
            disabled={isCancelling}
          >
            {isCancelling ? "Cancelling..." : "Confirm"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}