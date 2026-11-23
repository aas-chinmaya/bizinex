import { Activity, Wallet } from "lucide-react";
import type { CustomerOverviewDashboard } from "../../types";

interface ReceivablesActivitySectionProps {
  overview: CustomerOverviewDashboard["customerOverview"];
  receivables: CustomerOverviewDashboard["receivables"];
  activity: CustomerOverviewDashboard["customerActivity"];
}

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

export default function ReceivablesActivitySection({
  overview,
  receivables,
  activity,
}: ReceivablesActivitySectionProps) {
  return (
    <section className="rounded-2xl border border-border/60 bg-white p-5 shadow-sm sm:p-6">
      <header className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Wallet className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-semibold text-text">Outstanding &amp; receivables</h2>
          <p className="text-xs text-muted-foreground">Customer balances for this period</p>
        </div>
      </header>

      <div className="mt-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Total outstanding</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight text-text">
            {formatCurrency(receivables.totalOutstanding)}
          </p>
        </div>
        <span className="mb-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-50 text-primary">
          <Wallet className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-background px-3 py-3">
          <p className="text-xs text-muted-foreground">Customers with balance</p>
          <p className="mt-1 font-semibold text-text">
            {formatNumber(overview.customersWithOutstanding)}
          </p>
        </div>
        <div className="rounded-xl bg-background px-3 py-3">
          <p className="text-xs text-muted-foreground">Dormant customers</p>
          <p className="mt-1 inline-flex items-center gap-1.5 font-semibold text-text">
            <Activity className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            {formatNumber(activity.dormantCustomers)}
          </p>
        </div>
      </div>
    </section>
  );
}
