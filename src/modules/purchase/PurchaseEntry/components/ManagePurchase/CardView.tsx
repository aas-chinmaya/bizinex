import type { PurchaseEntry } from "../../types/purchase.types";
import { formatDate, formatMoney } from "../../utils/format";
import { ui } from "../../utils/ui";
import type { PurchaseLookups } from "../../hooks/usePurchaseLookups";
import PurchaseStatus from "./PurchaseStatus";

interface Props {
  entries: PurchaseEntry[];
  onEdit: (entry: PurchaseEntry) => void;
  onAddToInventory: (entry: PurchaseEntry) => void;
  addingInventoryId: string | null;
  lookups: PurchaseLookups;
}

export default function CardView({ entries, onEdit, onAddToInventory, addingInventoryId, lookups }: Props) {

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {entries.map((e) => (
        <article key={e.id} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
          <header className="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Invoice</p>
              <h4 className="mt-1 truncate text-base font-semibold text-slate-900">{e.invoiceNumber || "No invoice number"}</h4>
            </div>
            <PurchaseStatus entry={e} />
          </header>

          <div className="flex flex-1 flex-col gap-5 p-5">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
              <div className="min-w-0">
                <dt className="text-xs text-slate-500">Vendor</dt>
                <dd className="mt-0.5 truncate text-sm font-medium text-slate-800">{lookups.vendorLabel(e.vendorId) ?? "—"}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs text-slate-500">Branch</dt>
                <dd className="mt-0.5 truncate text-sm font-medium text-slate-800">{lookups.branchLabel(e.branchId) ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Invoice date</dt>
                <dd className="mt-0.5 text-sm font-medium text-slate-800">{formatDate(e.invoiceDate as string)}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Items</dt>
                <dd className="mt-0.5 text-sm font-medium tabular-nums text-slate-800">{e.items.length}</dd>
              </div>
            </dl>

            <div className="rounded-xl bg-primary/[0.045] px-4 py-3">
              <span className="block text-xs font-medium text-slate-500">Grand total</span>
              <strong className="mt-0.5 block text-2xl font-bold tabular-nums text-slate-900">{formatMoney(e.grandTotal)}</strong>
            </div>

            <dl className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Paid</dt>
                <dd className="mt-0.5 font-medium tabular-nums text-slate-800">{formatMoney(e.paidAmount)}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Balance</dt>
                <dd className="mt-0.5 font-semibold tabular-nums text-primary">{formatMoney(e.balanceAmount)}</dd>
              </div>
            </dl>

            <footer className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
              <span className="text-xs text-slate-500">Entered {formatDate(e.entryDate as string)}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  className={ui.btn}
                  onClick={() => onAddToInventory(e)}
                  disabled={e.status?.toUpperCase() === "COMPLETED" || addingInventoryId === e.id}
                >
                  {addingInventoryId === e.id ? "Adding…" : "Add to inventory"}
                </button>
                <button type="button" className={ui.btnPrimary} onClick={() => onEdit(e)}>
                  Edit
                </button>
              </div>
            </footer>
          </div>
        </article>
      ))}
    </div>
  );
}
