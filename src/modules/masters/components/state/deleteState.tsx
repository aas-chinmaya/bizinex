import { ConfirmDialog } from "@/components/ui/confirm-dialog";

interface DeleteStateProps {
  open: boolean;
  name: string;
  loading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DeleteState({ open, name, loading, onConfirm, onCancel }: DeleteStateProps) {
  return (
    <ConfirmDialog
      open={open}
      title="Delete State"
      description={`Delete ${name || "this state"}? This cannot be undone.`}
      confirmLabel="Delete"
      loading={loading}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
