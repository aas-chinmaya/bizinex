import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

interface Props {
  isReturnable: boolean;
  days: string;
  error?: string;
  onEligibilityChange: (allowed: boolean) => void;
  onDaysChange: (days: string) => void;
}

export function RuleConditions({ isReturnable, days, error, onEligibilityChange, onDaysChange }: Props) {
  return (
    <fieldset className="grid min-w-0 gap-2 rounded-md border bg-background px-3 py-2 sm:grid-cols-2 sm:items-start lg:grid-cols-1">
      <legend className="px-1 text-xs font-semibold text-text">Rule settings</legend>
      <div className="flex min-h-8 items-center gap-2">
        <label htmlFor="new-rule-eligible" className="text-xs font-medium text-text">Allow returns</label>
        <Switch id="new-rule-eligible" checked={isReturnable} onCheckedChange={onEligibilityChange} />
      </div>
      {isReturnable && (
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="new-rule-days" className="block text-xs font-medium text-text">Return window (days)</label>
          <Input
            id="new-rule-days"
            type="number"
            min={0}
            step={1}
            value={days}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "new-rule-error" : undefined}
            className="h-8 w-20 bg-background"
            onChange={(event) => onDaysChange(event.target.value)}
          />
          {error && <p id="new-rule-error" className="w-full text-xs text-red-600">{error}</p>}
        </div>
      )}
    </fieldset>
  );
}

