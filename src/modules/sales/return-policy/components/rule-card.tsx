import { useId } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/components/ui/utils";
import type { RulePatch, WorkRule } from "../types";

interface Props {
  rule: WorkRule;
  editing: boolean;
  error?: string;
  onPatch: (itemId: string, patch: RulePatch) => void;
  onToggleRemove: (itemId: string) => void;
}

export function RuleCard({ rule, editing, error, onPatch, onToggleRemove }: Props) {
  const daysId = useId();
  const { base, removed, isReturnable, days } = rule;
  const description = isReturnable ? "Returns allowed" : "Returns declined";

  return (
    <li className={cn("flex min-w-0 flex-col gap-2 rounded-lg border bg-white p-3", removed ? "border-red-200 bg-red-50/50" : "border-slate-200")}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className={cn("break-words text-sm font-semibold text-slate-950", removed && "line-through")}>{base.name}</h3>
          {base.sku && <p className="mt-1 break-words text-xs text-slate-600">{base.sku}</p>}
          {removed && <p className="mt-1 text-xs font-medium text-red-700">Removed when saved</p>}
          {rule.isNew && <p className="mt-1 text-xs font-medium text-primary">New rule</p>}
        </div>
        {editing && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={(removed ? "Restore " : "Remove ") + base.name + " rule"}
            className={cn("size-8 shrink-0 px-0", removed ? "text-primary" : "text-red-700")}
            onClick={() => onToggleRemove(base.itemId)}
          >
            {removed ? <RotateCcw aria-hidden="true" className="size-4" /> : <Trash2 aria-hidden="true" className="size-4" />}
          </Button>
        )}
      </div>
      <div className="mt-auto space-y-2 border-t border-slate-100 pt-2">
        <div className="flex items-center justify-between gap-3">
          <p className={cn("text-sm font-medium", isReturnable ? "text-primary" : "text-slate-700")}>{description}</p>
          {editing && (
            <Switch
              aria-label={base.name + " return eligibility"}
              checked={isReturnable}
              disabled={removed}
              onCheckedChange={(value) => onPatch(base.itemId, { isReturnable: value })}
            />
          )}
        </div>
        {isReturnable && (editing ? (
          <div className="space-y-1.5">
            <label htmlFor={daysId} className="text-sm text-slate-700">Return window (days)</label>
            <Input
              id={daysId}
              type="number"
              min={0}
              step={1}
              value={days}
              disabled={removed}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? daysId + "-error" : undefined}
              onChange={(event) => onPatch(base.itemId, { days: event.target.value })}
            />
            {error && <p id={daysId + "-error"} className="text-sm text-red-700">{error}</p>}
          </div>
        ) : <p className="text-sm text-slate-600">{days === "" ? "Unspecified return window" : days + " days to return"}</p>)}
      </div>
    </li>
  );
}

