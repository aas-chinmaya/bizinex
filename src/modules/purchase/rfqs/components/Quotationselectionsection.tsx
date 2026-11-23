"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Label } from "@/components/ui/label";

export interface QuotationDetails {
  submissionDeadline: string;
  currency: string;
  branchId: string;
  paymentTerms: string;
  deliveryTerms: string;
  deliveryAddress: string;
  termsAndConditions: string;
  notes: string;
}

export const initialQuotationDetails: QuotationDetails = {
  submissionDeadline: "",
  currency: "INR",
  branchId: "",
  paymentTerms: "",
  deliveryTerms: "",
  deliveryAddress: "",
  termsAndConditions: "",
  notes: "",
};

/** Formats a Date as the "YYYY-MM-DDTHH:mm" string a datetime-local input expects. */
const toLocalInputValue = (date: Date) => {
  const d = new Date(date);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

export const getLocalDateTime = () => toLocalInputValue(new Date());

const inputClass =
  "w-full rounded-md border border-input bg-white px-3 py-2 text-sm " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring " +
  "disabled:cursor-not-allowed disabled:opacity-60";

const errorInputClass = "border-red-500 focus-visible:ring-red-500";

/* ---------------------------------------------------------------------------
 * Deadline helpers
 * ------------------------------------------------------------------------- */

const deadlineInputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 " +
  "text-sm font-medium text-slate-900" +
  "transition-all" +
  "focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 " +
  "focus-visible:ring-ring" +
  "disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none";

const formatDeadline = (date: Date) =>
  new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);

const formatRelative = (target: Date, now: number) => {
  const diffMs = target.getTime() - now;
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
  const minutes = Math.round(diffMs / 60_000);
  const hours = Math.round(diffMs / 3_600_000);
  const days = Math.round(diffMs / 86_400_000);

  if (Math.abs(minutes) < 60) return rtf.format(minutes, "minute");
  if (Math.abs(hours) < 48) return rtf.format(hours, "hour");
  return rtf.format(days, "day");
};

/* ---------------------------------------------------------------------------
 * Deadline field
 * ------------------------------------------------------------------------- */

interface DeadlineFieldProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

function DeadlineField({ value, onChange, disabled }: DeadlineFieldProps) {
  const timeRef = useRef<HTMLInputElement>(null);
  const hintId = useId();

  // `null` until mounted, so server and client markup match (no hydration warning).
  const [now, setNow] = useState<number | null>(null);

  // Date and time are picked separately; the combined value is only reported
  // to the parent once both are chosen.
  const [datePart, setDatePart] = useState(value.slice(0, 10));
  const [timePart, setTimePart] = useState(value.slice(11, 16));

  // Keep the min date, relative text and validity fresh while the form is open.
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  // Sync when the parent sets or resets the value (e.g. loading a draft, form reset).
  useEffect(() => {
    if (value) {
      setDatePart(value.slice(0, 10));
      setTimePart(value.slice(11, 16));
    } else if (datePart && timePart) {
      setDatePart("");
      setTimePart("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const update = (nextDate: string, nextTime: string) => {
    setDatePart(nextDate);
    setTimePart(nextTime);
    onChange(nextDate && nextTime ? `${nextDate}T${nextTime}` : "");
  };

  const parsed = value ? new Date(value) : null;
  const isValidDate = parsed !== null && !Number.isNaN(parsed.getTime());
  const isPast = isValidDate && now !== null && parsed!.getTime() <= now;
  const error = isPast ? "Deadline must be in the future." : null;

  // Block native form submission too, not just show red text.
  useEffect(() => {
    timeRef.current?.setCustomValidity(error ?? "");
  }, [error]);

  const timeZone =
    typeof Intl !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : "";

  const fieldClass = `${deadlineInputClass} ${error ? errorInputClass : ""}`;

  return (
    <div className="sm:col-span-2">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-medium leading-none">
          Submission deadline *
        </span>
        {(datePart || timePart) && !disabled && (
          <button
            type="button"
            onClick={() => update("", "")}
            className="text-md text-primary underline-offset-2 hover:underline"
          >
            Clear
          </button>
        )}
      </div>

      <div className="mt-2 grid gap-3 sm:max-w-md sm:grid-cols-2">
        <div>
          <Label htmlFor="submissionDeadlineDate" className="text-xs text-muted-foreground">
            Select date
          </Label>
          <input
            id="submissionDeadlineDate"
            type="date"
            min={now ? toLocalInputValue(new Date(now)).slice(0, 10) : undefined}
            value={datePart}
            onChange={(e) => update(e.target.value, timePart)}
            required
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={hintId}
            className={`mt-1 ${fieldClass}`}
          />
        </div>

        <div>
          <Label htmlFor="submissionDeadlineTime" className="text-xs text-muted-foreground">
            Select time
          </Label>
          <input
            ref={timeRef}
            id="submissionDeadlineTime"
            type="time"
            value={timePart}
            onChange={(e) => update(datePart, e.target.value)}
            required
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={hintId}
            className={`mt-1 ${fieldClass}`}
          />
        </div>
      </div>

      <p
        id={hintId}
        aria-live="polite"
        className={`mt-2 text-xs ${error ? "text-red-600" : "text-muted-foreground"}`}
      >
        {error ??
          (isValidDate && now !== null
            ? `Suppliers must respond by ${formatDeadline(parsed!)} (${formatRelative(parsed!, now)})${
                timeZone ? ` · ${timeZone}` : ""
              }`
            : null)}
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Other fields
 * ------------------------------------------------------------------------- */

const TEXT_FIELDS: {
  key: "branchId" | "paymentTerms" | "deliveryTerms" | "deliveryAddress";
  label: string;
  placeholder: string;
}[] = [
  {
    key: "paymentTerms",
    label: "Payment terms",
    placeholder: "e.g. Payment within 30 days",
  },
  {
    key: "deliveryTerms",
    label: "Delivery terms",
    placeholder: "e.g. Delivery within 7 days",
  },
  {
    key: "deliveryAddress",
    label: "Delivery address",
    placeholder: "Enter delivery address",
  },
];

interface TextAreaFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  placeholder: string;
  disabled?: boolean;
}

function TextAreaField({
  id,
  label,
  value,
  onChange,
  maxLength,
  placeholder,
  disabled,
}: TextAreaFieldProps) {
  const nearLimit = value.length > maxLength * 0.9;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        <span
          className={`text-xs tabular-nums ${
            nearLimit ? "text-red-600" : "text-muted-foreground"
          }`}
        >
          {value.length.toLocaleString()} / {maxLength.toLocaleString()}
        </span>
      </div>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        maxLength={maxLength}
        disabled={disabled}
        placeholder={placeholder}
        className={`${inputClass} resize-y`}
      />
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Section
 * ------------------------------------------------------------------------- */

interface QuotationDetailsSectionProps {
  values: QuotationDetails;
  onChange: <K extends keyof QuotationDetails>(
    field: K,
    value: QuotationDetails[K]
  ) => void;
  disabled?: boolean;
}

export default function QuotationDetailsSection({
  values,
  onChange,
  disabled,
}: QuotationDetailsSectionProps) {
  return (
    <section className="space-y-4 rounded-lg border bg-white p-5">
      <h2 className="text-lg font-semibold">Quotation details</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <DeadlineField
          value={values.submissionDeadline}
          onChange={(v) => onChange("submissionDeadline", v)}
          disabled={disabled}
        />

        <div>
          <Label htmlFor="currency">Currency *</Label>
          <select
            id="currency"
            value={values.currency}
            onChange={(e) => onChange("currency", e.target.value)}
            required
            disabled={disabled}
            className={inputClass}
          >
            <option value="INR">INR — Indian Rupee</option>
            <option value="USD">USD — US Dollar</option>
            <option value="EUR">EUR — Euro</option>
          </select>
        </div>

        {TEXT_FIELDS.map(({ key, label, placeholder }) => (
          <div key={key}>
            <Label htmlFor={key}>{label}</Label>
            <input
              id={key}
              value={values[key]}
              onChange={(e) => onChange(key, e.target.value)}
              disabled={disabled}
              placeholder={placeholder}
              className={inputClass}
            />
          </div>
        ))}
      </div>

      <TextAreaField
        id="termsAndConditions"
        label="Terms and conditions"
        value={values.termsAndConditions}
        onChange={(v) => onChange("termsAndConditions", v)}
        maxLength={5000}
        disabled={disabled}
        placeholder="Enter quotation terms and conditions"
      />

     
    </section>
  );
}