"use client";

import { useState } from "react";
import { Trophy, UsersRound } from "lucide-react";
import type { CustomerOverviewDashboard, CustomerOverviewRanking } from "../../types";

interface CustomerRankingsSectionProps {
  rankings: CustomerOverviewDashboard["rankings"];
}

type RankingMetric = "sales" | "purchases" | "outstanding";

const rankingOptions: Array<{ label: string; value: RankingMetric }> = [
  { label: "By sales", value: "sales" },
  { label: "By purchases", value: "purchases" },
  { label: "By outstanding", value: "outstanding" },
];

function formatNumber(value: number | string | undefined) {
  const parsed = Number(value);
  return new Intl.NumberFormat("en-IN").format(Number.isFinite(parsed) ? parsed : 0);
}

function formatCurrency(value: number | string | undefined) {
  const parsed = Number(value);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(parsed) ? parsed : 0);
}

function getCustomerName(customer: CustomerOverviewRanking, index: number) {
  return (
    customer.customerName ??
    customer.name ??
    (customer.customerId
      ? `Customer ${customer.customerId.slice(0, 8)}`
      : `Customer ${index + 1}`)
  );
}

function getRankedValue(customer: CustomerOverviewRanking, metric: RankingMetric) {
  if (metric === "sales") {
    return customer.totalSales ?? customer.sales ?? customer.totalPurchaseAmount;
  }
  if (metric === "purchases") {
    return customer.purchaseCount ?? customer.totalPurchaseCount ?? customer.totalInvoices;
  }
  return customer.totalOutstanding ?? customer.outstanding;
}

function formatRankedValue(value: number | string | undefined, metric: RankingMetric) {
  return metric === "purchases" ? formatNumber(value) : formatCurrency(value);
}

function getRows(
  rankings: CustomerOverviewDashboard["rankings"],
  metric: RankingMetric,
) {
  if (metric === "sales") return rankings.bySales;
  if (metric === "purchases") return rankings.byPurchaseCount;
  return rankings.byOutstanding;
}

export default function CustomerRankingsSection({
  rankings,
}: CustomerRankingsSectionProps) {
  const [metric, setMetric] = useState<RankingMetric>("sales");
  const rows = getRows(rankings, metric).slice(0, 5);
  const selectedMetric =
    metric === "sales" ? "sales" : metric === "purchases" ? "purchases" : "outstanding";

  return (
    <section className="overflow-hidden rounded-2xl border border-border/60 bg-white shadow-sm">
      <header className="flex flex-col gap-4 border-b border-border/60 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Trophy className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-semibold text-text">Top 5 customers</h2>
            <p className="text-xs text-muted-foreground">Ranked for the selected period</p>
          </div>
        </div>
        <div
          className="flex flex-wrap gap-1 rounded-xl bg-background p-1"
          role="group"
          aria-label="Ranking metric"
        >
          {rankingOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setMetric(option.value)}
              aria-pressed={metric === option.value}
              className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                metric === option.value
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-white hover:text-text"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </header>

      {rows.length ? (
        <ol className="divide-y divide-border/60">
          {rows.map((customer, index) => (
            <li
              key={customer.customerId ?? `${metric}-${index}`}
              className="flex items-center gap-3 px-5 py-3.5"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-text">
                {getCustomerName(customer, index)}
              </span>
              <span className="text-right text-sm font-semibold text-text">
                {formatRankedValue(getRankedValue(customer, metric), metric)}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <div className="flex min-h-48 flex-col items-center justify-center px-5 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-500">
            <UsersRound className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-semibold text-text">No customer data available</p>
          <p className="mt-1 text-xs text-muted-foreground">
            No ranking data is available for {selectedMetric} in this period.
          </p>
        </div>
      )}
    </section>
  );
}
