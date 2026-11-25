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
    <fieldset className="min-w-0 space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
      <legend className="px-1 text-sm font-semibold text-slate-900">Rule settings</legend>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor="new-rule-eligible" className="text-sm font-medium text-slate-900">Allow returns</label>
        <Switch id="new-rule-eligible" checked={isReturnable} onCheckedChange={onEligibilityChange} />
      </div>
      {isReturnable && (
        <div className="space-y-2">
          <label htmlFor="new-rule-days" className="block text-sm font-medium text-slate-900">Return window (days)</label>
          <Input
            id="new-rule-days"
            type="number"
            min={0}
            step={1}
            value={days}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "new-rule-error" : undefined}
            className="bg-white"
            onChange={(event) => onDaysChange(event.target.value)}
          />
          {error && <p id="new-rule-error" className="text-sm text-red-700">{error}</p>}
        </div>
      )}
    </fieldset>
  );
}

