import { CircleDollarSign, CreditCard, UsersRound, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { CustomerOverviewDashboard } from "../../types";

interface CustomerOverviewSectionProps {
  overview: CustomerOverviewDashboard["customerOverview"];
  sales: CustomerOverviewDashboard["salesPerformance"];
  receivables: CustomerOverviewDashboard["receivables"];
}

function toNumber(value: number | string | undefined) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatNumber(value: number | string | undefined) {
  return new Intl.NumberFormat("en-IN").format(toNumber(value));
}

function formatCurrency(value: number | string | undefined) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(toNumber(value));
}

const cardStyles = {
  blue: "bg-blue-50 text-blue-600 ring-blue-100",
  green: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  orange: "bg-orange-50 text-orange-600 ring-orange-100",
  violet: "bg-violet-50 text-violet-600 ring-violet-100",
};

function SummaryCard({
  label,
  value,
  detail,
  icon: Icon,
  color,
}: {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  color: keyof typeof cardStyles;
}) {
  return (
    <article className="flex min-w-0 items-center gap-3 rounded-2xl border border-border/60 bg-white p-4 shadow-sm sm:p-5">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${cardStyles[color]}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-muted-foreground">{label}</p>
        <p className="mt-1 truncate text-2xl font-semibold tracking-tight text-text">{value}</p>
        <p className="mt-1 truncate text-xs text-muted-foreground">{detail}</p>
      </div>
    </article>
  );
}

export default function CustomerOverviewSection({
  overview,
  sales,
  receivables,
}: CustomerOverviewSectionProps) {
  return (
    <section aria-label="Customer and sales summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <SummaryCard
        label="Total customers"
        value={formatNumber(overview.totalCustomers)}
        detail={`${formatNumber(overview.activeCustomers)} active customers`}
        icon={UsersRound}
        color="blue"
      />
      <SummaryCard
        label="Total sales"
        value={formatCurrency(sales.totalSales)}
        detail={
          sales.salesGrowth === null
            ? "Selected period"
            : `${sales.salesGrowth > 0 ? "+" : ""}${sales.salesGrowth}% from previous period`
        }
        icon={CircleDollarSign}
        color="green"
      />
      <SummaryCard
        label="Total invoices"
        value={formatNumber(sales.totalInvoices)}
        detail={`Average ${formatCurrency(sales.averageInvoiceValue)} per invoice`}
        icon={CreditCard}
        color="orange"
      />
      <SummaryCard
        label="Total outstanding"
        value={formatCurrency(receivables.totalOutstanding)}
        detail={`${formatNumber(overview.customersWithOutstanding)} customers with a balance`}
        icon={Wallet}
        color="violet"
      />
    </section>
  );
}
