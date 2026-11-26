import { Check, Clock, ShieldCheck, SlidersHorizontal, X } from "lucide-react";
import { CatalogThumbnail } from "./catalog-thumbnail";
import type { ReturnPolicy, ReturnRule, RuleKind } from "../types";

export function SavedRuleRow({ kind, rule }: { kind: RuleKind; rule: ReturnRule }) {
  const Icon = !rule.isReturnable ? X : rule.returnPeriodDays === null ? Check : Clock;
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2 text-sm">
      <div className="flex min-w-0 items-center gap-2">
        <CatalogThumbnail kind={kind} image={rule.image} />
        <div className="min-w-0">
          <p className="break-words font-medium text-text">{rule.name}</p>
          {rule.sku && <p className="break-words text-xs text-muted">{rule.sku}</p>}
        </div>
      </div>
      <span className={rule.isReturnable
        ? "inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-xs font-medium text-blue-800"
        : "inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-800"
      }>
        <Icon aria-hidden="true" className="size-3" />
        {!rule.isReturnable
          ? "Returns declined"
          : rule.returnPeriodDays === null ? "Returns allowed" : rule.returnPeriodDays + " days"}
      </span>
    </li>
  );
}
export function PolicyOverview({ policy }: { policy: ReturnPolicy }) {
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold text-text">Policy defaults</h2>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="col-span-2 min-w-0 rounded-lg border border-gray-200 bg-background p-2.5 sm:col-span-1">
          <dt className="flex items-center gap-1.5 text-xs font-medium text-gray-700"><SlidersHorizontal aria-hidden="true" className="size-3.5 text-blue-800" /> Policy name</dt>
          <dd className="break-words text-sm font-medium text-text">{policy.policyName}</dd>
        </div>
        <div className="min-w-0 rounded-lg border border-gray-200 bg-background p-2.5">
          <dt className="flex items-center gap-1.5 text-xs font-medium text-gray-700"><ShieldCheck aria-hidden="true" className="size-3.5 text-blue-800" /> Return eligibility</dt>
          <dd className="text-sm font-medium text-text">{policy.isReturnAllowed ? "Allowed" : "Declined"}</dd>
        </div>
        {policy.isReturnAllowed && (
          <div className="min-w-0 rounded-lg border border-gray-200 bg-background p-2.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-gray-700"><Clock aria-hidden="true" className="size-3.5 text-blue-800" /> Return window</dt>
            <dd className="text-sm font-medium text-text">
              {policy.defaultReturnPeriodDays === null ? "Unspecified" : policy.defaultReturnPeriodDays + " days"}
            </dd>
          </div>
        )}
      </dl>
    </section>
  );
}
