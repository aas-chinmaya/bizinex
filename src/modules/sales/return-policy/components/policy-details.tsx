"use client";

import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { PolicyValues } from "../types";

interface Props {
  values: PolicyValues;
  errors: Record<string, string>;
  showErrors: boolean;
  onChange: <K extends keyof PolicyValues>(key: K, value: PolicyValues[K]) => void;
}

export function PolicyDetails({ values, errors, showErrors, onChange }: Props) {
  const id = useId();
  const nameError = showErrors ? errors.policyName : undefined;
  const daysError = showErrors ? errors.days : undefined;

  return (
    <section aria-labelledby={id + "-heading"} className="space-y-4">
      <div className="space-y-0.5">
        <h2 id={id + "-heading"} className="text-sm font-semibold text-text">Policy defaults</h2>
        <p className="text-xs text-muted">These settings apply when an item has no category or product rule.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="min-w-0 space-y-1.5">
          <label htmlFor={id + "-name"} className="block text-xs font-medium text-text">Policy name</label>
          <Input
            id={id + "-name"}
            value={values.policyName}
            className="h-9"
            required
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? id + "-name-error" : undefined}
            onChange={(event) => onChange("policyName", event.target.value)}
          />
          {nameError && <p id={id + "-name-error"} className="text-xs text-red-600">{nameError}</p>}
        </div>
        <div className="min-w-0 space-y-1.5">
          <label htmlFor={id + "-returns"} className="block text-xs font-medium text-text">Return eligibility</label>
          <div className="flex h-9 w-fit items-center gap-2.5 rounded-md border border-gray-300 px-2.5">
            <Switch
              id={id + "-returns"}
              checked={values.isReturnAllowed}
              onCheckedChange={(value) => onChange("isReturnAllowed", value)}
            />
            <span className="text-sm text-text">{values.isReturnAllowed ? "Allowed" : "Declined"}</span>
          </div>
        </div>
        {values.isReturnAllowed && (
          <div className="space-y-1.5">
            <label htmlFor={id + "-days"} className="block text-xs font-medium text-text">Return window</label>
            <div className="flex items-center gap-2">
              <Input
                id={id + "-days"}
                type="number"
                min={0}
                step={1}
                required
                value={values.days}
                aria-invalid={Boolean(daysError)}
                aria-describedby={daysError ? id + "-days-error" : undefined}
                onChange={(event) => onChange("days", event.target.value)}
                className="h-9 w-24"
              />
              <span className="text-sm text-muted">days</span>
            </div>
            {daysError && <p id={id + "-days-error"} className="text-xs text-red-600">{daysError}</p>}
          </div>
        )}
      </div>
    </section>
  );
}
