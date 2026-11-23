// modules/sales/overview/components/sales-overview-dashboard.tsx

"use client";

import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Clock,
  FileText,
  Filter,
  IndianRupee,
  Receipt,
  RefreshCw,
  ShoppingCart,
  TrendingUp,
  Users,
  Wallet,
  Package,
  AlertCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DateRangePicker } from "@/components/ui/date-range-picker";

import { useGetSalesBillingOverviewQuery } from "../api/sales-billing-overview";
import type { OverviewFilterParams } from "../types/sales-billing-overview.types";

/* -------------------------------------------------------------------------- */
/* Config — single blue family only                                            */
/* -------------------------------------------------------------------------- */

const FILTER_OPTIONS = [
  { label: "Today", value: "today" },
  { label: "Yesterday", value: "yesterday" },
  { label: "Last 7 Days", value: "last7" },
  { label: "This Month", value: "thisMonth" },
  { label: "Last 30 Days", value: "last30" },
  { label: "This Quarter", value: "thisQuarter" },
  { label: "This Year", value: "thisYear" },
  { label: "Custom Range", value: "custom" },
] as const;

/** Theme tokens — use CSS vars only (primary / secondary) */
const PRIMARY = "var(--primary, #3a86ff)";
const SECONDARY = "var(--secondary, #ebf2ff)";

const INVOICE_STATUSES = [
  { key: "DRAFT", label: "Draft" },
  { key: "ISSUED", label: "Issued" },
  { key: "PARTIALLY_PAID", label: "Partially paid" },
  { key: "PAID", label: "Paid" },
  { key: "CANCELLED", label: "Cancelled" },
] as const;

/* -------------------------------------------------------------------------- */
/* Helpers                                                                     */
/* -------------------------------------------------------------------------- */

function cn(...c: (string | false | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? n : 0);

const num = (n: number) =>
  new Intl.NumberFormat("en-IN").format(Number.isFinite(n) ? n : 0);

const pct = (part: number, total: number) =>
  total > 0 ? Math.max(0, Math.min(100, (part / total) * 100)) : 0;

function toISODate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function toOffsetISO(d: Date, endOfDay = false) {
  const x = new Date(d);
  if (endOfDay) x.setHours(23, 59, 59, 999);
  else x.setHours(0, 0, 0, 0);

  const p = (n: number, l = 2) => String(n).padStart(l, "0");
  const off = -x.getTimezoneOffset();
  const sign = off >= 0 ? "+" : "-";
  const abs = Math.abs(off);

  return (
    `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}` +
    `T${p(x.getHours())}:${p(x.getMinutes())}:${p(x.getSeconds())}.${p(x.getMilliseconds(), 3)}` +
    `${sign}${p(Math.floor(abs / 60))}:${p(abs % 60)}`
  );
}

function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function getDateRange(period: string): OverviewFilterParams {
  const now = new Date();
  const end = new Date(now);
  const start = new Date(now);

  switch (period) {
    case "today":
      break;
    case "yesterday":
      start.setDate(start.getDate() - 1);
      end.setDate(end.getDate() - 1);
      break;
    case "last7":
      start.setDate(start.getDate() - 6);
      break;
    case "thisMonth":
      start.setDate(1);
      break;
    case "last30":
      start.setDate(start.getDate() - 29);
      break;
    case "thisQuarter":
      start.setMonth(Math.floor(now.getMonth() / 3) * 3, 1);
      break;
    case "thisYear":
      start.setMonth(0, 1);
      break;
    default:
      start.setDate(start.getDate() - 29);
  }

  return { fromDate: toOffsetISO(start), toDate: toOffsetISO(end, true) };
}

function shortDay(period: string) {
  const parts = period.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return period;
  return parseISODate(period).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}

/* -------------------------------------------------------------------------- */
/* Building blocks — blue only                                                 */
/* -------------------------------------------------------------------------- */

const cardCls = "rounded-xl border border-[color-mix(in_srgb,var(--primary,#3a86ff)_20%,white)] bg-white shadow-sm";

function KpiCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--primary,#3a86ff)_20%,white)] bg-white p-4 shadow-sm">
      <span className="absolute inset-x-0 top-0 h-1 bg-primary" />
      <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-white shadow-sm">
        <Icon className="size-5" />
      </div>
      <div className="mt-3 text-2xl font-semibold tabular-nums text-gray-900">{value}</div>
      <div className="text-sm font-medium text-primary">{label}</div>
      {sub ? <div className="mt-0.5 truncate text-[11px] text-slate-500">{sub}</div> : null}
    </div>
  );
}

function Panel({
  title,
  children,
  right,
}: {
  title: string;
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <div className={cn(cardCls, "p-4")}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
          <span className="inline-block h-4 w-1 rounded-full bg-primary" />
          {title}
        </h2>
        {right}
      </div>
      {children}
    </div>
  );
}

function EmptyHint({ text = "No data for this period" }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-8 text-slate-400">
      <AlertCircle className="size-5" />
      <span className="text-xs">{text}</span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Page                                                                        */
/* -------------------------------------------------------------------------- */

export default function SalesOverviewDashboard() {
  const [period, setPeriod] = useState("today");
  const [appliedFrom, setAppliedFrom] = useState(() => toISODate(new Date()));
  const [appliedTo, setAppliedTo] = useState(() => toISODate(new Date()));

  const params = useMemo<OverviewFilterParams>(() => {
    if (period === "custom") {
      return {
        fromDate: toOffsetISO(parseISODate(appliedFrom)),
        toDate: toOffsetISO(parseISODate(appliedTo), true),
      };
    }
    return getDateRange(period);
  }, [period, appliedFrom, appliedTo]);

  const { data, isLoading, isFetching, isError, refetch } =
    useGetSalesBillingOverviewQuery(params);

  const loading = isLoading || (!data && isFetching);

  const handleRefresh = () => {
    const iso = toISODate(new Date());
    setPeriod("today");
    setAppliedFrom(iso);
    setAppliedTo(iso);
    setTimeout(() => refetch(), 0);
  };

  /* ---- derived from API only ---- */
  const o = data?.overview;
  const sales = data?.sales;
  const products = data?.products;
  const customers = data?.customers;
  const collections = data?.collections;
  const receivables = data?.receivables;
  const tax = data?.tax;
  const paymentBehaviour = data?.paymentBehaviour;

  const daily = useMemo(
    () =>
      [...(sales?.trends?.day ?? [])]
        .sort((a, b) => a.period.localeCompare(b.period))
        .map((d) => ({
          label: shortDay(d.period),
          sales: d.sales,
          invoices: d.invoiceCount,
          qty: d.quantity,
        })),
    [sales]
  );

  const statuses = INVOICE_STATUSES.map((s) => {
    const row = sales?.statusBreakdown?.find((x) => x.status === s.key);
    return { ...s, count: row?.count ?? 0, value: row?.value ?? 0 };
  }).filter((s) => s.count > 0 || s.value > 0);

  const topProducts = products?.topSelling?.byRevenue ?? [];
  const topCustomers = customers?.topCustomers?.byRevenue ?? [];
  const ageing = receivables?.ageing ?? [];
  const categoryBreakdown = products?.categoryBreakdown ?? [];

  const hasCollections =
    (collections?.summary?.totalCollected ?? 0) > 0 ||
    (collections?.paymentModes?.length ?? 0) > 0;

  const hasQuotations =
    (data?.quotations?.summary?.totalQuotations ?? 0) > 0;

  return (
    <div className="min-h-full w-full bg-slate-50">
      <div className="mx-auto w-full max-w-7xl space-y-4 px-3 py-4 sm:px-4 lg:px-6">
        {/* Header */}
        <div
          className={cn(
            cardCls,
            "flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4"
          )}
        >
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold tracking-tight text-gray-900 sm:text-2xl">
              Sales Overview
            </h1>
            <p className="mt-0.5 truncate text-xs text-slate-500 sm:text-sm">
              Sales, receivables &amp; collections
            </p>
          </div>

          <div className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto sm:flex-nowrap sm:gap-2">
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="h-8 w-[130px] rounded-md border-[color-mix(in_srgb,var(--primary,#3a86ff)_20%,white)] bg-white text-xs font-medium shadow-none sm:h-9 sm:w-[140px]">
                <div className="flex items-center gap-1.5">
                  <Filter className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <SelectValue />
                </div>
              </SelectTrigger>
              <SelectContent align="end">
                {FILTER_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value} className="text-xs">
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {period === "custom" && (
              <DateRangePicker
                value={{
                  from: parseISODate(appliedFrom),
                  to: parseISODate(appliedTo),
                }}
                onApply={({ from, to }) => {
                  setAppliedFrom(toISODate(from));
                  setAppliedTo(toISODate(to));
                }}
                className="flex-1 sm:flex-none"
              />
            )}

            <Button
              variant="outline"
              size="sm"
              className="h-8 shrink-0 gap-1.5 rounded-md border-[color-mix(in_srgb,var(--primary,#3a86ff)_20%,white)] bg-white px-2.5 text-xs text-primary hover:bg-[var(--secondary,#ebf2ff)] sm:h-9 sm:px-3"
              onClick={handleRefresh}
              disabled={isFetching}
            >
              <RefreshCw className={cn("h-3.5 w-3.5", isFetching && "animate-spin")} />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
          </div>
        </div>

        {isError && !data ? (
       

  <div
    className={cn(
      cardCls,
      "flex min-h-[400px] w-full flex-col items-center justify-center gap-4 p-6"
    )}
  >
    <AlertCircle className="size-10 text-red-500" />

    <p className="text-center text-sm font-medium text-gray-600">
      Error loading sales overview.
    </p>

    <Button
      variant="outline"
      size="sm"
      onClick={() => refetch()}
      disabled={isFetching}
    >
      <RefreshCw className={cn("mr-2 size-4", isFetching && "animate-spin")} />
      Try again
    </Button>
  </div>


        ) : loading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32 w-full rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
        ) : (
          <>
            {/* KPI row — only fields present in overview */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <KpiCard
                icon={TrendingUp}
                label="Total Sales"
                value={inr(o?.totalSales ?? 0)}
                sub={
                  o?.totalTax != null
                    ? `Tax ${inr(o.totalTax)} · Taxable ${inr(o.totalTaxableAmount ?? 0)}`
                    : undefined
                }
              />
              <KpiCard
                icon={Receipt}
                label="Invoices"
                value={num(o?.numberOfSalesInvoices ?? 0)}
                sub={
                  o?.averageInvoiceValue != null
                    ? `Avg ${inr(o.averageInvoiceValue)}`
                    : undefined
                }
              />
              <KpiCard
                icon={Wallet}
                label="Outstanding"
                value={inr(o?.totalOutstanding ?? 0)}
                sub={
                  o?.overdueOutstanding != null
                    ? `Overdue ${inr(o.overdueOutstanding)}`
                    : undefined
                }
              />
              <KpiCard
                icon={IndianRupee}
                label="Collected"
                value={inr(o?.totalCollected ?? 0)}
                sub={
                  collections?.summary?.collectionRate != null
                    ? `Rate ${collections.summary.collectionRate}%`
                    : undefined
                }
              />
            </div>

            {/* Secondary strip — quantity & items if present */}
            {(o?.totalQuantitySold != null || o?.totalItemsSold != null) && (
              <div className={cn(cardCls, "grid grid-cols-2 gap-0 sm:grid-cols-4")}>
                <div className="flex items-center gap-3 border-b border-[color-mix(in_srgb,var(--primary,#3a86ff)_12%,white)] p-4 sm:border-b-0 sm:border-r">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--secondary,#ebf2ff)] text-primary">
                    <Package className="size-[18px]" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs text-slate-500">Qty sold</div>
                    <div className="truncate text-base font-semibold tabular-nums text-gray-900">
                      {num(o?.totalQuantitySold ?? 0)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 border-b border-[color-mix(in_srgb,var(--primary,#3a86ff)_12%,white)] p-4 sm:border-b-0 sm:border-r">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--secondary,#ebf2ff)] text-primary">
                    <ShoppingCart className="size-[18px]" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs text-slate-500">Items sold</div>
                    <div className="truncate text-base font-semibold tabular-nums text-gray-900">
                      {num(o?.totalItemsSold ?? 0)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 border-b border-[color-mix(in_srgb,var(--primary,#3a86ff)_12%,white)] p-4 sm:border-b-0 sm:border-r">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--secondary,#ebf2ff)] text-primary">
                    <Users className="size-[18px]" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs text-slate-500">Customers</div>
                    <div className="truncate text-base font-semibold tabular-nums text-gray-900">
                      {num(customers?.summary?.customersWhoPurchased ?? 0)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--secondary,#ebf2ff)] text-primary">
                    <FileText className="size-[18px]" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs text-slate-500">Tax (CGST+SGST)</div>
                    <div className="truncate text-base font-semibold tabular-nums text-gray-900">
                      {inr(tax?.summary?.totalTax ?? o?.totalTax ?? 0)}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Sales trend + Invoice status */}
            <div className="grid gap-4 lg:grid-cols-5">
              <div className="lg:col-span-3">
                <Panel title="Sales trend">
                  {daily.length === 0 ? (
                    <EmptyHint />
                  ) : (
                    <div className="h-56 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={daily} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                          <XAxis
                            dataKey="label"
                            tick={{ fontSize: 11, fill: "#64748b" }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            tick={{ fontSize: 11, fill: "#64748b" }}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(v) =>
                              v >= 100000 ? `${(v / 100000).toFixed(1)}L` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : String(v)
                            }
                          />
                          <RechartsTooltip
                            formatter={(value) => [
                              inr(typeof value === "number" ? value : Number(value) || 0),
                              "Sales",
                            ]}
                            contentStyle={{
                              borderRadius: 8,
                              border: "1px solid color-mix(in srgb, var(--primary, #3a86ff) 25%, white)",
                              fontSize: 12,
                            }}
                          />
                          <Bar dataKey="sales" radius={[6, 6, 0, 0]} fill={PRIMARY} maxBarSize={40} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </Panel>
              </div>

              <div className="lg:col-span-2">
                <Panel title="Invoice status">
                  {statuses.length === 0 ? (
                    <EmptyHint />
                  ) : (
                    <div className="space-y-3">
                      {statuses.map((s) => {
                        const total = statuses.reduce((a, x) => a + x.value, 0);
                        const width = pct(s.value, total);
                        return (
                          <div key={s.key}>
                            <div className="mb-1 flex items-center justify-between text-xs">
                              <span className="font-medium text-gray-700">{s.label}</span>
                              <span className="tabular-nums text-slate-500">
                                {s.count} · {inr(s.value)}
                              </span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-[var(--secondary,#ebf2ff)]">
                              <div
                                className="h-full rounded-full bg-primary transition-all"
                                style={{ width: `${width}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Panel>
              </div>
            </div>

            {/* Products + Customers */}
            <div className="grid gap-4 lg:grid-cols-2">
              <Panel title="Top products by revenue">
                {topProducts.length === 0 ? (
                  <EmptyHint />
                ) : (
                  <div className="space-y-2">
                    {topProducts.slice(0, 5).map((p, i) => (
                      <div
                        key={p.productId ?? p.itemCode}
                        className="flex items-center gap-3 rounded-lg border border-[color-mix(in_srgb,var(--primary,#3a86ff)_12%,white)] bg-[var(--secondary,#ebf2ff)]/60 px-3 py-2.5"
                      >
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-white">
                          {i + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium text-gray-900">
                            {p.itemName}
                          </div>
                          <div className="truncate text-[11px] text-slate-500">
                            {p.itemCode}
                            {p.categoryName ? ` · ${p.categoryName}` : ""}
                            {` · Qty ${num(p.quantity)}`}
                          </div>
                        </div>
                        <div className="shrink-0 text-right text-sm font-semibold tabular-nums text-primary">
                          {inr(p.revenue)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>

              <Panel title="Top customers">
                {topCustomers.length === 0 ? (
                  <EmptyHint />
                ) : (
                  <div className="space-y-2">
                    {topCustomers.slice(0, 5).map((c, i) => (
                      <div
                        key={c.customerId}
                        className="flex items-center gap-3 rounded-lg border border-[color-mix(in_srgb,var(--primary,#3a86ff)_12%,white)] bg-[var(--secondary,#ebf2ff)]/60 px-3 py-2.5"
                      >
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-white">
                          {i + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium text-gray-900">
                            {c.name}
                            {c.companyName ? ` · ${c.companyName}` : ""}
                          </div>
                          <div className="truncate text-[11px] text-slate-500">
                            {c.invoiceCount} inv · Qty {num(c.quantity)}
                            {c.outstanding > 0 ? ` · Due ${inr(c.outstanding)}` : ""}
                          </div>
                        </div>
                        <div className="shrink-0 text-right text-sm font-semibold tabular-nums text-primary">
                          {inr(c.revenue)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
            </div>

            {/* Receivables ageing + Payment behaviour */}
            <div className="grid gap-4 lg:grid-cols-2">
              <Panel title="Receivables ageing">
                {ageing.every((b) => b.amount === 0) ? (
                  <EmptyHint text="No outstanding" />
                ) : (
                  <div className="space-y-3">
                    {ageing.map((b) => {
                      const total = ageing.reduce((a, x) => a + x.amount, 0);
                      const width = pct(b.amount, total);
                      return (
                        <div key={b.bucket}>
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="font-medium text-gray-700">{b.bucket} days</span>
                            <span className="tabular-nums text-slate-500">
                              {inr(b.amount)}
                              {b.invoiceCount > 0 ? ` · ${b.invoiceCount} inv` : ""}
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-[var(--secondary,#ebf2ff)]">
                            <div
                              className="h-full rounded-full bg-primary transition-all"
                              style={{ width: `${width}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                    {receivables?.summary && (
                      <div className="mt-3 flex flex-wrap gap-3 border-t border-[color-mix(in_srgb,var(--primary,#3a86ff)_12%,white)] pt-3 text-xs text-slate-600">
                        <span>
                          Total due:{" "}
                          <strong className="text-gray-900">
                            {inr(receivables.summary.totalOutstanding)}
                          </strong>
                        </span>
                        <span>
                          Overdue:{" "}
                          <strong className="text-gray-900">
                            {inr(receivables.summary.overdueOutstanding)}
                          </strong>
                          {receivables.summary.overduePercentage != null
                            ? ` (${receivables.summary.overduePercentage}%)`
                            : ""}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </Panel>

              <Panel title="Payment behaviour">
                {paymentBehaviour ? (
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-lg border border-[color-mix(in_srgb,var(--primary,#3a86ff)_12%,white)] bg-[var(--secondary,#ebf2ff)]/70 p-3 text-center">
                      <div className="text-2xl font-semibold tabular-nums text-primary">
                        {num(paymentBehaviour.fullyPaidInvoices)}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500">Fully paid</div>
                    </div>
                    <div className="rounded-lg border border-[color-mix(in_srgb,var(--primary,#3a86ff)_12%,white)] bg-[var(--secondary,#ebf2ff)]/70 p-3 text-center">
                      <div className="text-2xl font-semibold tabular-nums text-primary">
                        {num(paymentBehaviour.partiallyPaidInvoices)}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500">Partial</div>
                    </div>
                    <div className="rounded-lg border border-[color-mix(in_srgb,var(--primary,#3a86ff)_12%,white)] bg-[var(--secondary,#ebf2ff)]/70 p-3 text-center">
                      <div className="text-2xl font-semibold tabular-nums text-primary">
                        {num(paymentBehaviour.unpaidInvoices)}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500">Unpaid</div>
                    </div>
                    <div className="col-span-3 flex flex-wrap gap-3 border-t border-[color-mix(in_srgb,var(--primary,#3a86ff)_12%,white)] pt-3 text-xs text-slate-600">
                      <span>
                        Uncollected:{" "}
                        <strong className="text-gray-900">
                          {inr(paymentBehaviour.uncollectedAmount)}
                        </strong>
                      </span>
                      {paymentBehaviour.paidAmount > 0 && (
                        <span>
                          Paid:{" "}
                          <strong className="text-gray-900">
                            {inr(paymentBehaviour.paidAmount)}
                          </strong>
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <EmptyHint />
                )}
              </Panel>
            </div>

            {/* Category breakdown (if any) */}
            {categoryBreakdown.length > 0 && (
              <Panel title="Category breakdown">
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {categoryBreakdown.map((c) => (
                    <div
                      key={c.categoryId ?? c.categoryName}
                      className="rounded-lg border border-[color-mix(in_srgb,var(--primary,#3a86ff)_12%,white)] bg-[var(--secondary,#ebf2ff)]/60 px-3 py-2.5"
                    >
                      <div className="truncate text-sm font-medium text-gray-900">
                        {c.categoryName ?? "Uncategorised"}
                      </div>
                      <div className="mt-1 flex items-baseline justify-between gap-2">
                        <span className="text-sm font-semibold tabular-nums text-primary">
                          {inr(c.revenue)}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          Qty {num(c.quantity)} · {c.invoiceCount} inv
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </Panel>
            )}

            {/* Collections (only if data exists) */}
            {hasCollections && (
              <Panel title="Collections">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-lg border border-[color-mix(in_srgb,var(--primary,#3a86ff)_12%,white)] bg-[var(--secondary,#ebf2ff)]/70 p-3">
                    <div className="text-xs text-slate-500">Collected</div>
                    <div className="mt-1 text-lg font-semibold tabular-nums text-primary">
                      {inr(collections?.summary?.totalCollected ?? 0)}
                    </div>
                  </div>
                  <div className="rounded-lg border border-[color-mix(in_srgb,var(--primary,#3a86ff)_12%,white)] bg-[var(--secondary,#ebf2ff)]/70 p-3">
                    <div className="text-xs text-slate-500">Payments</div>
                    <div className="mt-1 text-lg font-semibold tabular-nums text-primary">
                      {num(collections?.summary?.paymentCount ?? 0)}
                    </div>
                  </div>
                  <div className="rounded-lg border border-[color-mix(in_srgb,var(--primary,#3a86ff)_12%,white)] bg-[var(--secondary,#ebf2ff)]/70 p-3">
                    <div className="text-xs text-slate-500">Avg payment</div>
                    <div className="mt-1 text-lg font-semibold tabular-nums text-primary">
                      {inr(collections?.summary?.averagePaymentAmount ?? 0)}
                    </div>
                  </div>
                  <div className="rounded-lg border border-[color-mix(in_srgb,var(--primary,#3a86ff)_12%,white)] bg-[var(--secondary,#ebf2ff)]/70 p-3">
                    <div className="text-xs text-slate-500">Collection rate</div>
                    <div className="mt-1 text-lg font-semibold tabular-nums text-primary">
                      {collections?.summary?.collectionRate ?? 0}%
                    </div>
                  </div>
                </div>
              </Panel>
            )}

            {/* Tax summary (compact) */}
            {tax?.summary && (tax.summary.totalTax > 0 || tax.summary.taxableSales > 0) && (
              <Panel title="Tax summary">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  <div>
                    <div className="text-xs text-slate-500">Taxable</div>
                    <div className="mt-0.5 text-sm font-semibold tabular-nums text-gray-900">
                      {inr(tax.summary.taxableSales)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">CGST</div>
                    <div className="mt-0.5 text-sm font-semibold tabular-nums text-gray-900">
                      {inr(tax.summary.cgst)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">SGST</div>
                    <div className="mt-0.5 text-sm font-semibold tabular-nums text-gray-900">
                      {inr(tax.summary.sgst)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">IGST</div>
                    <div className="mt-0.5 text-sm font-semibold tabular-nums text-gray-900">
                      {inr(tax.summary.igst)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Total tax</div>
                    <div className="mt-0.5 text-sm font-semibold tabular-nums text-primary">
                      {inr(tax.summary.totalTax)}
                    </div>
                  </div>
                </div>
              </Panel>
            )}

            {/* Footer meta */}
            {data?.generatedAt && (
              <div className="flex items-center justify-end gap-1.5 text-[11px] text-slate-400">
                <Clock className="size-3" />
                Updated{" "}
                {new Date(data.generatedAt).toLocaleString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
