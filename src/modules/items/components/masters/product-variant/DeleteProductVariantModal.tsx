"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import { notify } from "@/lib/toast";
import { productVariantService } from "../../../services/product-variant.service";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId: string;
  variantId: string;
  sku: string;
  onDeleteSuccess: () => void;
}

const getErrorMessage = (error: unknown) => {
  if (
    error &&
    typeof error === "object" &&
    "response" in error &&
    error.response &&
    typeof error.response === "object" &&
    "data" in error.response &&
    error.response.data &&
    typeof error.response.data === "object" &&
    "message" in error.response.data &&
    typeof error.response.data.message === "string"
  ) {
    return error.response.data.message;
  }
  return error instanceof Error
    ? error.message
    : "Could not delete this product variant.";
};

export default function DeleteProductVariantModal({
  open,
  onOpenChange,
  productId,
  variantId,
  sku,
  onDeleteSuccess,
}: Props) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await productVariantService.delete(productId, variantId);
      notify.success("Product variant deleted successfully.");
      onOpenChange(false);
      onDeleteSuccess();
    } catch (error) {
      notify.error(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal open={open} onOpenChange={deleting ? undefined : onOpenChange}>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>Delete product variant</ModalTitle>
        </ModalHeader>
        <ModalBody>
          <p className="text-sm text-slate-600">
            Are you sure you want to delete variant{" "}
            <span className="font-semibold text-slate-900">{sku || variantId}</span>?
          </p>
        </ModalBody>
        <ModalFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={deleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
