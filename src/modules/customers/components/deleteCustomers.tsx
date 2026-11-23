"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { Customer } from "@/modules/customers/types";

interface DeleteCustomerProps {
  customer: Customer;
  onDelete: () => Promise<boolean>;
}

export default function DeleteCustomer({
  customer,
  onDelete,
}: DeleteCustomerProps) {
  const [loading, setLoading] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const handleDelete = async () => {
    try {
      setLoading(true);
      if (await onDelete()) {
        setIsConfirmOpen(false);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        size="icon"
        variant="ghost"
        className="h-8 w-8"
        title="Delete customer"
        aria-label={`Delete ${customer.name}`}
        onClick={(event) => {
          event.stopPropagation();
          setIsConfirmOpen(true);
        }}
        disabled={loading}
      >
        <Trash2 className="h-4 w-4" />
      </Button>

      <ConfirmDialog
        open={isConfirmOpen}
        title="Delete customer?"
        description={`Are you sure you want to delete ${customer.name}? This cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        loading={loading}
        onConfirm={() => {
          void handleDelete();
        }}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  );
}