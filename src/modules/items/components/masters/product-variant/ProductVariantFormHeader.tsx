"use client";

import { ArrowLeft } from "lucide-react";

interface Props {
  isEdit: boolean;
  onBack: () => void;
}

export default function ProductVariantFormHeader({ isEdit, onBack }: Props) {
  return (
    <header className="flex items-start gap-3">
      <button
        type="button"
        onClick={onBack}
        aria-label="Go back"
        className="mt-1 rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
      >
        <ArrowLeft className="h-4 w-4" />
      </button>
      <div>
        <p className="text-sm font-medium text-primary">PRODUCT CATALOG</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">
          {isEdit ? "Edit product variants" : "Add product variants"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {isEdit
            ? "Update this product's variant types and values."
            : "Choose a product and configure its variant types and values."}
        </p>
      </div>
    </header>
  );
}
