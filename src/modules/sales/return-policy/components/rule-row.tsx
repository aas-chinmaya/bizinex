import { useId } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/components/ui/utils";
import { CatalogThumbnail } from "./catalog-thumbnail";
import type { RuleKind, RulePatch, WorkRule } from "../types";

interface Props {
  kind: RuleKind;
  rule: WorkRule;
  error?: string;
  onPatch: (itemId: string, patch: RulePatch) => void;
  onToggleRemove: (itemId: string) => void;
}

export function RuleRow({ kind, rule, error, onPatch, onToggleRemove }: Props) {
  const daysId = useId();
  const { base, removed, isReturnable, days } = rule;

  return (
    <li className={cn("grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-2 px-2 py-2 sm:grid-cols-[minmax(0,1fr)_8rem_8rem_auto]", removed && "bg-red-50/50")}>
      <div className="flex min-w-0 items-center gap-2 self-center">
        <CatalogThumbnail kind={kind} image={base.image} />
        <div className="min-w-0">
          <p className={cn("break-words text-sm font-medium text-text", removed && "line-through")}>{base.name}</p>
          {base.sku && <p className="break-words text-xs text-muted">{base.sku}</p>}
          {removed && <p className="text-xs text-red-700">Removed when saved</p>}
        </div>
      </div>
      <div className="col-start-1 row-start-2 flex min-h-8 items-center gap-2 sm:col-start-auto sm:row-start-auto">
        <Switch
          aria-label={base.name + " return eligibility"}
          checked={isReturnable}
          disabled={removed}
          onCheckedChange={(value) => onPatch(base.itemId, { isReturnable: value })}
        />
        <span className="text-xs text-muted">{isReturnable ? "Allowed" : "Declined"}</span>
      </div>
      <div className="col-start-2 row-start-2 sm:col-start-auto sm:row-start-auto">
        {isReturnable && (
          <>
            <div className="flex items-center gap-1.5">
              <Input
                id={daysId}
                type="number"
                min={0}
                step={1}
                className="h-8 w-16"
                value={days}
                disabled={removed}
                aria-label={base.name + " return window in days"}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? daysId + "-error" : undefined}
                onChange={(event) => onPatch(base.itemId, { days: event.target.value })}
              />
              <span className="text-xs text-muted">days</span>
            </div>
            {error && <p id={daysId + "-error"} className="mt-1 text-xs text-red-700">{error}</p>}
          </>
        )}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label={(removed ? "Restore " : "Remove ") + base.name + " rule"}
        className={cn("col-start-2 row-start-1 size-8 justify-self-end px-0 sm:col-start-auto sm:row-start-auto", removed ? "text-primary" : "text-red-600")}
        onClick={() => onToggleRemove(base.itemId)}
      >
        {removed ? <RotateCcw aria-hidden="true" className="size-3.5" /> : <Trash2 aria-hidden="true" className="size-3.5" />}
      </Button>
    </li>
  );
}

