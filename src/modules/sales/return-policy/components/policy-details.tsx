"use client";

import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { SalesSectionCard } from "@/modules/sales/shared/components/ui/sales-table";
import type { PolicyValues } from "../types";

interface Props {
  values: PolicyValues;
  errors: Record<string, string>;
  showErrors: boolean;
  onChange: <K extends keyof PolicyValues>(key: K, value: PolicyValues[K]) => void;
}

const labelClass = "block text-[10px] font-semibold uppercase tracking-wide text-slate-500";

export function PolicyDetails({ values, errors, showErrors, onChange }: Props) {
  const nameError = showErrors ? errors.policyName : undefined;
  const daysError = showErrors ? errors.days : undefined;

  return (
    <SalesSectionCard title="General policy">
      <div className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="min-w-0 space-y-1">
          <label htmlFor="return-policy-name" className={labelClass}>Policy name</label>
          <Input
            id="return-policy-name"
            value={values.policyName}
            className="h-9"
            required
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? "policy-name-error" : undefined}
            onChange={(event) => onChange("policyName", event.target.value)}
          />
          {nameError && <p id="policy-name-error" className="text-xs text-red-700">{nameError}</p>}
        </div>
        <div className="space-y-1">
          <label htmlFor="return-policy-allowed" className={labelClass}>Return eligibility</label>
          <div className="flex min-h-9 items-center gap-2">
            <Switch
              id="return-policy-allowed"
              checked={values.isReturnAllowed}
              onCheckedChange={(value) => onChange("isReturnAllowed", value)}
            />
            <span className="text-sm text-slate-700">{values.isReturnAllowed ? "Allowed" : "Declined"}</span>
          </div>
        </div>
        {values.isReturnAllowed && (
          <div className="space-y-1">
            <label htmlFor="return-policy-days" className={labelClass}>Return window (days)</label>
            <Input
              id="return-policy-days"
              type="number"
              min={0}
              step={1}
              required
              value={values.days}
              aria-invalid={Boolean(daysError)}
              aria-describedby={daysError ? "policy-days-error" : undefined}
              onChange={(event) => onChange("days", event.target.value)}
              className="h-9 w-24"
            />
            {daysError && <p id="policy-days-error" className="text-xs text-red-700">{daysError}</p>}
          </div>
        )}
      </div>
    </SalesSectionCard>
  );
}
