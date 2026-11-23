import { Eye, Pencil } from "lucide-react";
import type { PurchaseEntry } from "../../types/purchase.types";
import { formatDate, formatMoney } from "../../utils/format";
import { ui } from "../../utils/ui";
import type { PurchaseLookups } from "../../hooks/usePurchaseLookups";
import PurchaseStatus from "./PurchaseStatus";

interface Props {
  entries: PurchaseEntry[];
  onEdit: (entry: PurchaseEntry) => void;
  onView: (entry: PurchaseEntry) => void;
  onAddToInventory: (entry: PurchaseEntry) => void;
  addingInventoryId: string | null;
  lookups: PurchaseLookups;
}

const num = "text-right tabular-nums";

export default function TableView({ entries, onEdit, onView, onAddToInventory, addingInventoryId, lookups }: Props) {

  return (
    <div className={ui.tableWrap}>
      <table className="w-full min-w-[980px] border-separate border-spacing-0">
        <thead>
          <tr>
            <th className={ui.th}>Invoice</th>
            <th className={ui.th}>Vendor</th>
            <th className={ui.th}>Branch</th>
            <th className={ui.th}>Invoice date</th>
            <th className={`${ui.th} text-right`}>Items</th>
            <th className={`${ui.th} text-right`}>Grand total</th>
            <th className={`${ui.th} text-right`}>Balance</th>
            <th className={ui.th}>Status</th>
            <th className={`${ui.th} text-right`}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((e) => (
            <tr key={e.id} className="hover:bg-slate-50">
              <td className={ui.td}>
                <span className="font-semibold text-slate-900">{e.invoiceNumber || "—"}</span>
                {e.referenceNo && <div className="text-xs text-slate-500">Ref {e.referenceNo}</div>}
              </td>
              <td className={ui.td}>{lookups.vendorLabel(e.vendorId) ?? "—"}</td>
              <td className={ui.td}>{lookups.branchLabel(e.branchId) ?? "—"}</td>
              <td className={ui.td}>{formatDate(e.invoiceDate as string)}</td>
              <td className={`${ui.td} ${num}`}>{e.items.length}</td>
              <td className={`${ui.td} ${num} font-medium text-slate-900`}>{formatMoney(e.grandTotal)}</td>
              <td className={`${ui.td} ${num}`}>{formatMoney(e.balanceAmount)}</td>
              <td className={ui.td}>
                <PurchaseStatus entry={e} />
              </td>
              <td className={`${ui.td} text-right`}>
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    className={ui.btn}
                    onClick={() => onAddToInventory(e)}
                    disabled={e.status?.toUpperCase() === "COMPLETED" || addingInventoryId === e.id}
                  >
                    {addingInventoryId === e.id ? "Adding…" : "Add to inventory"}
                  </button>
                  <button
                    type="button"
                    className="rounded-md p-2 text-blue-600 transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-primary"
                    onClick={() => onEdit(e)}
                    aria-label={`Edit purchase entry ${e.invoiceNumber || e.id}`}
                    title="Edit purchase entry"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="rounded-md p-2 text-violet-600 transition hover:bg-violet-50 focus-visible:outline-2 focus-visible:outline-primary"
                    onClick={() => onView(e)}
                    aria-label={`View purchase entry ${e.invoiceNumber || e.id}`}
                    title="View purchase entry"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
