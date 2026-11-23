import { toNumber } from "../../utils/format";
import type { PurchaseEntry } from "../../types/purchase.types";

const STYLES = {
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  part: "bg-amber-50 text-amber-700 ring-amber-600/20",
  due: "bg-red-50 text-red-700 ring-red-600/20",
} as const;

export default function PurchaseStatus({ entry }: { entry: PurchaseEntry }) {
  if (entry.status?.toUpperCase() === "COMPLETED") {
    return (
      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STYLES.completed}`}>
        Completed
      </span>
    );
  }

  const due = toNumber(entry.balanceAmount);
  const paid = toNumber(entry.paidAmount);
  const state = due <= 0 ? "paid" : paid > 0 ? "part" : "due";
  const text = state === "paid" ? "Paid" : state === "part" ? "Part paid" : "Unpaid";
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STYLES[state]}`}>
      {text}
    </span>
  );
}
