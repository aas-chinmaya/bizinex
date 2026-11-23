"use client";

import { Building2, CalendarDays, UsersRound,ChartNoAxesCombined } from "lucide-react";
import type { CustomerOverviewDashboard } from "../../types";
import CustomerOverviewSection from "./customerOverviewSection";
import CustomerRankingsSection from "./customerRankingsSection";
import ReceivablesActivitySection from "./receivablesActivitySection";
import SalesTrendSection from "./salesTrendSection";
import CustomerInsightsSection from "./customerInsightsSection";

interface CustomerDashboardProps {
  data: CustomerOverviewDashboard | null;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

export default function CustomerDashboard({ data }: CustomerDashboardProps) {
  if (!data) {
    return (
      <div className="rounded-2xl border border-border/60 bg-white px-6 py-12 text-center shadow-sm">
        <UsersRound className="mx-auto h-9 w-9 text-muted-foreground" aria-hidden="true" />
        <h2 className="mt-3 text-lg font-semibold text-text">
          Customer dashboard data unavailable
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Load the customer analytics response to view this dashboard.
        </p>
      </div>
    );
  }

  return (
    <main className="space-y-5">
      <header className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ChartNoAxesCombined className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-text sm:text-2xl">
              Customer insights
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Track customer growth, sales, and outstanding balances at a glance.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-2 rounded-lg border border-border/60 bg-background px-3 py-2 font-medium capitalize text-text">
            <CalendarDays className="h-4 w-4 text-primary" aria-hidden="true" />
            {data.filters.period.replaceAll("_", " ")}
          </span>
          {/* <span className="inline-flex items-center gap-2 rounded-lg border border-border/60 bg-background px-3 py-2 text-muted-foreground">
            <Building2 className="h-4 w-4 text-primary" aria-hidden="true" />
            <span title={data.filters.branchId}>
              Branch · {data.filters.branchId.slice(0, 8)}
            </span>
          </span> */}
          <span className="px-1 text-xs text-muted-foreground">
            {formatDate(data.filters.startDate)} – {formatDate(data.filters.endDate)}
          </span>
        </div>
      </header>

      <CustomerOverviewSection
        overview={data.customerOverview}
        sales={data.salesPerformance}
        receivables={data.receivables}
      />

      <div className="grid gap-4 lg:grid-cols-[1.65fr_1fr]">
        <SalesTrendSection salesTrend={data.salesTrend} />
        <ReceivablesActivitySection
          overview={data.customerOverview}
          receivables={data.receivables}
          activity={data.customerActivity}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <CustomerRankingsSection rankings={data.rankings} />
        <CustomerInsightsSection />
      </div>
    </main>
  );
}
