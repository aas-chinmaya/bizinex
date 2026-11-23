"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

import {
    REPORT_FORMATS,
    type ReportFormat,
    type ReportMaster,
    type ReportMasterPayload,
} from "../types/Reportmaster.types";

// Mirrors the backend validator
const REPORT_KEY_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const NEW_CATEGORY_VALUE = "__new_category__";

interface Props {
    open: boolean;
    report: ReportMaster | null; // null = create mode
    categories: string[];
    submitting: boolean;
    serverError?: string | null;
    onClose: () => void;
    onSubmit: (payload: ReportMasterPayload) => void;
}

interface FormState {
    reportKey: string;
    name: string;
    category: string;
    description: string;
    supportedFormats: ReportFormat[];
    displayOrder: string;
    isActive: boolean;
    isCustomCategory: boolean;
    customCategory: string;
}

const emptyState: FormState = {
    reportKey: "",
    name: "",
    category: "",
    description: "",
    supportedFormats: ["EXCEL", "PDF"],
    displayOrder: "0",
    isActive: true,
    isCustomCategory: false,
    customCategory: "",
};

const fromReport = (r: ReportMaster): FormState => ({
    reportKey: r.reportKey,
    name: r.name,
    category: r.category,
    description: r.description ?? "",
    supportedFormats: r.supportedFormats,
    displayOrder: String(r.displayOrder),
    isActive: r.isActive,
    isCustomCategory: false,
    customCategory: "",
});

// Theme tokens: --primary, --secondary, --background, --surface, --text, --muted
const inputClass =
    "w-full rounded-md border border-gray-300 bg-surface px-3 py-2 text-sm text-[var(--text)] " +
    "placeholder:text-[var(--muted)] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25";

export default function ReportMasterForm({
    open,
    report,
    categories,
    submitting,
    serverError,
    onClose,
    onSubmit,
}: Props) {
    const [form, setForm] = useState<FormState>(emptyState);
    const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

    useEffect(() => {
        if (open) {
            setForm(report ? fromReport(report) : emptyState);
            setErrors({});
        }
    }, [open, report]);

    if (!open) return null;

    const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
        setForm((prev) => ({ ...prev, [key]: value }));

    const toggleFormat = (format: ReportFormat) =>
        set(
            "supportedFormats",
            form.supportedFormats.includes(format)
                ? form.supportedFormats.filter((f) => f !== format)
                : [...form.supportedFormats, format]
        );

    const validate = () => {
        const next: typeof errors = {};
        const key = form.reportKey.trim().toLowerCase();

        if (!REPORT_KEY_REGEX.test(key))
            next.reportKey = "Use lowercase letters, numbers and single hyphens, e.g. sales-summary.";
        if (!form.name.trim()) next.name = "Enter a report name.";
        const category = form.isCustomCategory
            ? form.customCategory.trim()
            : form.category.trim();
        if (!category) next.category = "Select or enter a category.";
        if (form.supportedFormats.length === 0)
            next.supportedFormats = "Select at least one format.";

        const order = Number(form.displayOrder);
        if (!Number.isInteger(order) || order < 0)
            next.displayOrder = "Enter a whole number, 0 or higher.";

        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const handleSubmit = () => {
        if (!validate()) return;
        onSubmit({
            reportKey: form.reportKey.trim().toLowerCase(),
            name: form.name.trim(),
            category: form.isCustomCategory
                ? form.customCategory.trim()
                : form.category.trim(),
            description: form.description.trim() || null,
            supportedFormats: form.supportedFormats,
            displayOrder: Number(form.displayOrder),
            isActive: form.isActive,
        });
    };

    const isEdit = Boolean(report);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-master-form-title"
        >
            <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-surface text-[var(--text)] shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
                    <h2 id="report-master-form-title" className="text-base font-semibold">
                        {isEdit ? "Edit report" : "Add report"}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="rounded p-1 text-[var(--muted)] hover:bg-secondary hover:text-primary"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* Body */}
                <div className="space-y-4 px-5 py-4">
                    {serverError && (
                        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                            {serverError}
                        </p>
                    )}

                    <Field label="Report key" error={errors.reportKey} hint="Unique and stable. Used by code to find this report.">
                        <input
                            className={inputClass}
                            value={form.reportKey}
                            onChange={(e) => set("reportKey", e.target.value)}
                            placeholder="sales-summary"
                            autoFocus
                        />
                    </Field>

                    <Field label="Name" error={errors.name}>
                        <input
                            className={inputClass}
                            value={form.name}
                            onChange={(e) => set("name", e.target.value)}
                            placeholder="Sales summary"
                        />
                    </Field>

                    <div className="grid grid-cols-2 gap-4">
                        <Field label="Category" error={errors.category} hint="Choose an existing category or add a new one.">
                            <select
                                className={inputClass}
                                value={form.isCustomCategory ? NEW_CATEGORY_VALUE : form.category}
                                onChange={(event) => {
                                    const value = event.target.value;
                                    const isCustomCategory = value === NEW_CATEGORY_VALUE;
                                    set("isCustomCategory", isCustomCategory);
                                    set("category", isCustomCategory ? "" : value);
                                    set("customCategory", "");
                                }}
                            >
                                <option value="">Select a category</option>
                                {Array.from(
                                    new Set([...categories, report?.category ?? ""]),
                                )
                                    .filter(Boolean)
                                    .map((category) => (
                                        <option key={category} value={category}>
                                            {category}
                                        </option>
                                    ))}
                                <option value={NEW_CATEGORY_VALUE}>Other (new category)</option>
                            </select>
                            {form.isCustomCategory && (
                                <input
                                    className={inputClass}
                                    value={form.customCategory}
                                    onChange={(event) =>
                                        set("customCategory", event.target.value)
                                    }
                                    placeholder="Enter a category"
                                />
                            )}
                        </Field>
                        <Field label="Display order" error={errors.displayOrder}>
                            <input
                                type="number"
                                min={0}
                                className={inputClass}
                                value={form.displayOrder}
                                onChange={(e) => set("displayOrder", e.target.value)}
                            />
                        </Field>
                    </div>

                    <Field label="Description">
                        <textarea
                            rows={3}
                            className={inputClass}
                            value={form.description}
                            onChange={(e) => set("description", e.target.value)}
                            placeholder="What this report shows"
                        />
                    </Field>

                    <Field label="Export formats" error={errors.supportedFormats}>
                        <div className="flex gap-4">
                            {REPORT_FORMATS.map((format) => {
                                const checked = form.supportedFormats.includes(format);

                                return (
                                    <label
                                        key={format}
                                        className="flex cursor-pointer items-center gap-2 text-sm text-[var(--text)]"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => toggleFormat(format)}
                                            className="h-4 w-4 accent-[var(--primary)]"
                                        />
                                        {format === "EXCEL" ? "Excel" : "PDF"}
                                    </label>
                                );
                            })}
                        </div>
                    </Field>

                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={form.isActive}
                            onChange={(e) => set("isActive", e.target.checked)}
                            className="h-4 w-4 accent-[var(--primary)]"
                        />
                        Active
                    </label>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-2 rounded-b-xl border-t border-gray-200 bg-[var(--background)] px-5 py-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-md border border-gray-300 bg-surface px-4 py-2 text-sm hover:bg-secondary hover:text-primary"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-60"
                    >
                        {submitting ? "Saving…" : isEdit ? "Save changes" : "Add report"}
                    </button>
                </div>
            </div>
        </div>
    );
}

function Field({
    label,
    hint,
    error,
    children,
}: {
    label: string;
    hint?: string;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="space-y-1">
            <label className="block text-sm font-medium text-[var(--text)]">{label}</label>
            {children}
            {error ? (
                <p className="text-xs text-red-600">{error}</p>
            ) : hint ? (
                <p className="text-xs text-[var(--muted)]">{hint}</p>
            ) : null}
        </div>
    );
}