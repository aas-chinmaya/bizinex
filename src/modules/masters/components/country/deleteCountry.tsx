import { ConfirmDialog } from "@/components/ui/confirm-dialog";

interface DeleteCountryProps {
  open: boolean;
  name: string;
  loading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DeleteCountry({ open, name, loading, onConfirm, onCancel }: DeleteCountryProps) {
  return (
    <ConfirmDialog
      open={open}
      title="Delete Country"
      description={`Delete ${name || "this country"}? Countries with states may not be deletable.`}
      confirmLabel="Delete"
      loading={loading}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
