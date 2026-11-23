import { BarChart3 } from "lucide-react";
import type { CustomerOverviewDashboard } from "../../types";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface SalesTrendSectionProps {
  salesTrend: CustomerOverviewDashboard["salesTrend"];
}

function toNumber(value: number | string | undefined) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatCurrency(value: number | string | undefined) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(toNumber(value));
}

export default function SalesTrendSection({ salesTrend }: SalesTrendSectionProps) {
  const trend = salesTrend.map((point, index) => ({
    label: point.period ?? point.month ?? point.date ?? `Period ${index + 1}`,
    sales: toNumber(point.sales ?? point.totalSales),
  }));
  const hasSales = trend.some((point) => point.sales > 0);

  return (
    <section className="min-w-0 rounded-2xl border border-border/60 bg-white shadow-sm">
      <header className="border-b border-border/60 px-5 py-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
          Sales activity
        </p>
        <h2 className="mt-1 text-base font-semibold text-text">Sales trend</h2>
        <p className="mt-1 text-sm text-muted-foreground">Sales over the selected period</p>
      </header>
      <div className="h-[300px] px-4 py-4 sm:px-6">
        {hasSales ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trend} margin={{ top: 12, right: 12, left: 0, bottom: 4 }}>
              <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "#737373" }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "#737373" }}
                tickFormatter={(value: number) =>
                  value >= 1000 ? `₹${(value / 1000).toFixed(0)}k` : `₹${value}`
                }
              />
              <Tooltip
                formatter={(value) => [formatCurrency(Number(value)), "Sales"]}
                contentStyle={{ borderRadius: 12, borderColor: "#e5e7eb" }}
              />
              <Bar dataKey="sales" fill="var(--primary)" radius={[6, 6, 0, 0]} maxBarSize={44} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <BarChart3 className="h-8 w-8 text-muted-foreground/50" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-text">No sales trend available</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Trend data will appear here when sales are recorded.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
