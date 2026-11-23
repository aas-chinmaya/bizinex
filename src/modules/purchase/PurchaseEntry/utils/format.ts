import type { ApiValue } from "../types/purchase.types";

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export const toNumber = (v: ApiValue | undefined): number => {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? ""));
  return Number.isFinite(n) ? n : 0;
};

export const formatMoney = (v: ApiValue | undefined) =>
  v === null || v === undefined || v === "" ? "—" : money.format(toNumber(v));

export const formatDate = (v: string | null | undefined) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

export const formatQty = (v: ApiValue | undefined) =>
  v === null || v === undefined || v === "" ? "—" : String(toNumber(v));
