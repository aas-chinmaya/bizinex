import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  onEdit: () => void;
  onDelete: () => void;
  disabled: boolean;
}

export function PolicyViewActions({ onEdit, onDelete, disabled }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <Button type="button" size="sm" variant="ghost" onClick={onDelete} disabled={disabled} className="gap-1.5">
        <Trash2 aria-hidden="true" className="size-3.5" /> Delete
      </Button>
      <Button type="button" size="sm" onClick={onEdit} disabled={disabled} className="gap-1.5">
        <Pencil aria-hidden="true" className="size-3.5" /> Edit
      </Button>
    </div>
  );
}
