import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  onEdit: () => void;
  onDelete: () => void;
  disabled: boolean;
}

export function PolicyHeader({ onEdit, onDelete, disabled }: Props) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-2">
      <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">Return policy</h1>
      <div className="flex items-center gap-1.5">
        <Button type="button" size="sm" variant="ghost" onClick={onDelete} disabled={disabled} className="gap-1.5">
          <Trash2 aria-hidden="true" className="size-3.5" /> Delete
        </Button>
        <Button type="button" size="sm" onClick={onEdit} disabled={disabled} className="gap-1.5">
          <Pencil aria-hidden="true" className="size-3.5" /> Edit
        </Button>
      </div>
    </header>
  );
}
