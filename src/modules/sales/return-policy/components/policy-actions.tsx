import { Button } from "@/components/ui/button";

interface Props {
  creating: boolean;
  dirty: boolean;
  saving: boolean;
  canSubmit: boolean;
  onCancel: () => void;
}

export function PolicyActions({ creating, dirty, saving, canSubmit, onCancel }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {!creating && <Button type="button" size="sm" variant="ghost" disabled={saving} onClick={onCancel}>Cancel</Button>}
      <Button type="submit" size="sm" disabled={saving || !canSubmit || !dirty}>
        {saving ? "Saving…" : creating ? "Create policy" : "Save changes"}
      </Button>
    </div>
  );
}

