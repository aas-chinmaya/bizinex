import { HEADER_FIELDS } from "../../types/purchase.types";
import type { PurchaseFormApi } from "../../hooks/usePurchaseForm";
import { formatMoney } from "../../utils/format";
import { ui } from "../../utils/ui";
import type { PurchaseLookups } from "../../hooks/usePurchaseLookups";
import EditableLookupField from "./EditableLookupField";
import ItemsTable from "./ItemsTable";

interface Props {
  form: PurchaseFormApi;
  lookups: PurchaseLookups;
  isEdit?: boolean;
  onAddVendor: () => void;
}

const INPUT_FIELDS = HEADER_FIELDS.filter(
  (f) => !f.computed && !f.backendManaged && f.key !== "entryDate",
);

export default function PurchaseForm({ form, lookups, isEdit = false, onAddVendor }: Props) {
  const { values, computed, setHeader } = form;
  const h = computed.header;

  const lines: [string, string | undefined][] = [
    ["Subtotal", h.subtotal],
    ["Discount", h.discount],
    ["Taxable amount", h.taxableAmount],
    ["CGST", h.cgst],
    ["SGST", h.sgst],
    ["IGST", h.igst],
    ["Cess", h.cess],
    ["Round off", values.header.roundOff],
  ];

  return (
    <div className="space-y-5">
      {/* 1. Invoice */}
      <section className={ui.card} aria-labelledby="details-title">
        <div className={ui.cardHead}>
          <h3 id="details-title" className={ui.cardTitle}>
            Invoice details
          </h3>
          <p className={ui.cardSub}>Supplier invoice information and payment received so far.</p>
        </div>
        <div className="grid grid-cols-1 gap-x-4 gap-y-4 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {INPUT_FIELDS.map((f) => (
            f.key === "vendorId" ? (
              <EditableLookupField
                key={f.key}
                label="Vendor"
                value={values.header[f.key] ?? ""}
                options={lookups.vendors}
                onChange={(value) => setHeader(f.key, value)}
                placeholder={lookups.loading ? "Loading vendors…" : "Search or select a vendor"}
                allowCustomValue={false}
                action={{ label: "Add vendor", onClick: onAddVendor }}
              />
            ) : (
              <label key={f.key} className="flex flex-col gap-1.5">
                <span className={ui.label}>{f.label}</span>
                <input
                  className={ui.input}
                  type={f.type}
                  step={f.type === "number" ? "any" : undefined}
                  value={values.header[f.key] ?? ""}
                  autoComplete="off"
                  onChange={(e) => setHeader(f.key, e.target.value)}
                />
              </label>
            )
          ))}
        </div>
      </section>

      {/* 2. Items (3 rows each) */}
      <ItemsTable form={form} lookups={lookups} showBinLocation={isEdit} />

      {/* 3. Summary */}
      <section className={ui.card} aria-labelledby="summary-title">
        <div className={ui.cardHead}>
          <h3 id="summary-title" className={ui.cardTitle}>
            Summary
          </h3>
          <p className={ui.cardSub}>Calculated automatically from the items above.</p>
        </div>
        <dl className="ml-auto max-w-md space-y-2 p-5 text-sm">
          {lines.map(([label, value]) => (
            <div key={label} className="flex items-center justify-between">
              <dt className="text-slate-500">{label}</dt>
              <dd className="font-medium tabular-nums text-slate-800">{formatMoney(value || null)}</dd>
            </div>
          ))}
          <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-base">
            <dt className="font-semibold text-slate-900">Grand total</dt>
            <dd className="font-bold tabular-nums text-slate-900">{formatMoney(h.grandTotal || null)}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-slate-500">Paid</dt>
            <dd className="font-medium tabular-nums text-slate-800">{formatMoney(values.header.paidAmount || null)}</dd>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-primary/5 px-3 py-2">
            <dt className="font-semibold text-primary">Balance due</dt>
            <dd className="font-bold tabular-nums text-primary">{formatMoney(h.balanceAmount || null)}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
