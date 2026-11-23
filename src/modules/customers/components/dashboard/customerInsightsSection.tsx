import Link from "next/link";
import { ArrowRight, Lightbulb, TrendingUp } from "lucide-react";

export default function CustomerInsightsSection() {
  return (
    <section className="overflow-hidden rounded-2xl border border-border/60 bg-white shadow-sm">
      <header className="flex items-center gap-3 border-b border-border/60 px-5 py-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
          <Lightbulb className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-semibold text-text">Customer insights</h2>
          <p className="text-xs text-muted-foreground">A simple way to grow your customer base</p>
        </div>
      </header>
      <div className="flex min-h-[220px] flex-col items-center justify-center gap-5 p-6 text-center sm:flex-row sm:text-left">
        <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-blue-50 text-primary">
          <TrendingUp className="h-12 w-12" strokeWidth={1.6} aria-hidden="true" />
        </span>
        <div>
          <h3 className="font-semibold text-text">Grow your customer base</h3>
          <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
            Add customer details to keep relationships organized and understand your sales better.
          </p>
          <Link
            href="/customers/all-customers"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
          >
            All customer
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
