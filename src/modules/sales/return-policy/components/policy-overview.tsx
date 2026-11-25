import { SalesSectionCard } from "@/modules/sales/shared/components/ui/sales-table";
import type { ReturnPolicy, ReturnRule } from "../types";

interface Props {
  policy: ReturnPolicy;
  categoryRules: ReturnRule[];
  productRules: ReturnRule[];
}

function SavedRules({ title, rules }: { title: string; rules: ReturnRule[] }) {
  return (
    <section className="border-t border-slate-100 py-3">
      <h4 className="text-sm font-semibold text-slate-800">{title}</h4>
      {rules.length === 0 ? (
        <p className="mt-1 text-xs text-slate-500">No exceptions</p>
      ) : (
        <ul className="mt-1 divide-y divide-slate-100">
          {rules.map((rule) => (
            <li key={rule.itemId} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-1.5 text-sm">
              <span className="min-w-0 break-words text-slate-900">
                {rule.name}
                {rule.sku && <span className="ml-2 text-xs text-slate-500">{rule.sku}</span>}
              </span>
              <span className="text-xs text-slate-600">
                {!rule.isReturnable
                  ? "Returns declined"
                  : rule.returnPeriodDays === null ? "Returns allowed" : rule.returnPeriodDays + " days"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function PolicyOverview({ policy, categoryRules, productRules }: Props) {
  return (
    <SalesSectionCard title="Policy details">
      <dl className="grid grid-cols-2 gap-3 pb-3 sm:grid-cols-3">
        <div className="col-span-2 min-w-0 sm:col-span-1">
          <dt className="text-xs text-slate-500">Policy name</dt>
          <dd className="break-words text-sm font-medium text-slate-900">{policy.policyName}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">Return eligibility</dt>
          <dd className="text-sm font-medium text-slate-900">{policy.isReturnAllowed ? "Allowed" : "Declined"}</dd>
        </div>
        {policy.isReturnAllowed && (
          <div>
            <dt className="text-xs text-slate-500">Return window</dt>
            <dd className="text-sm font-medium text-slate-900">
              {policy.defaultReturnPeriodDays === null ? "Unspecified" : policy.defaultReturnPeriodDays + " days"}
            </dd>
          </div>
        )}
      </dl>
      <SavedRules title="Category rules" rules={categoryRules} />
      <SavedRules title="Product rules" rules={productRules} />
    </SalesSectionCard>
  );
}
