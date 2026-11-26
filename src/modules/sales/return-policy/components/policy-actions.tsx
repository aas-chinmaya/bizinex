import { Check, Loader2, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  creating: boolean;
  dirty: boolean;
  saving: boolean;
  canSubmit: boolean;
  onCancel: () => void;
}

export function PolicyActions({ creating, dirty, saving, canSubmit, onCancel }: Props) {
  const ActionIcon = saving ? Loader2 : creating ? Plus : Check;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {!creating && <Button type="button" size="sm" variant="ghost" disabled={saving} onClick={onCancel} className="gap-1.5"><X aria-hidden="true" className="size-3.5" /> Cancel</Button>}
      <Button type="submit" size="sm" disabled={saving || !canSubmit || !dirty} className="gap-1.5">
        <ActionIcon aria-hidden="true" className={saving ? "size-3.5 motion-safe:animate-spin" : "size-3.5"} />
        {saving ? "Saving…" : creating ? "Create policy" : "Save changes"}
      </Button>
    </div>
  );
}

