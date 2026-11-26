import type {
  ReturnPolicy,
  ReturnPolicyData,
  ReturnRule,
  RulePayload,
  RuleKind,
} from "../types";

export const DEFAULT_POLICY = {
  policyName: "Default Return Policy",
  isReturnAllowed: true,
  defaultReturnPeriodDays: 7,
  status: "ACTIVE",
};

const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const num = (v: unknown) =>
  v === null || v === undefined || v === "" ? null : Number(v);

function mapPolicy(p: any): ReturnPolicy | null {
  if (!p?.id && !p?._id) return null;
  return {
    id: str(p.id ?? p._id),
    policyName: str(p.policyName) || DEFAULT_POLICY.policyName,
    isReturnAllowed: Boolean(p.isReturnAllowed ?? p.returnsAllowed ?? true),
    defaultReturnPeriodDays: num(p.defaultReturnPeriodDays),
    status: str(p.status) || "ACTIVE",
  };
}

function mapRules(list: unknown, kind: RuleKind): ReturnRule[] {
  return (Array.isArray(list) ? list : []).map((r: any) => {
    const itemId = str(kind === "category" ? r?.categoryId ?? r?.category?.id : r?.productId ?? r?.product?.id);
    return {
      id: r?.id ? str(r.id) : r?._id ? str(r._id) : undefined,
      itemId,
      name:
        str(
          kind === "category"
            ? r?.categoryName ?? r?.category?.categoryName ?? r?.category?.name
            : r?.productName ?? r?.product?.itemName ?? r?.product?.name
        ) || itemId,
      sku: str(r?.sku ?? r?.product?.itemCode ?? r?.product?.sku),
      image: kind === "product" ? str(r?.product?.image ?? r?.image) || undefined : undefined,
      isReturnable: Boolean(r?.isReturnable ?? r?.returnsAllowed ?? true),
      returnPeriodDays: num(r?.returnPeriodDays),
    };
  });
}

/** Response → UI data. Returns null when no policy exists yet. */
export function mapReturnPolicyResponse(response: unknown): ReturnPolicyData | null {
  const body = response as any;
  const payload = body?.data ?? body;
  const raw = payload?.policy ?? payload;

  const policy = mapPolicy(raw);
  if (!policy) return null;

  return {
    policy,
    categoryRules: mapRules(payload?.categoryRules ?? raw?.categoryRules, "category"),
    productRules: mapRules(payload?.productRules ?? raw?.productRules, "product"),
  };
}

/** UI rule → backend rule. */
export const toRulePayload = (kind: RuleKind, r: ReturnRule): RulePayload => ({
  id: r.id,
  ...(kind === "category" ? { categoryId: r.itemId } : { productId: r.itemId }),
  isReturnable: r.isReturnable,
  returnPeriodDays: r.returnPeriodDays,
});

export const rulesKey = (kind: RuleKind) =>
  kind === "category" ? "categoryRules" : "productRules";

/** Backend sends zod errors as a JSON string — turn it into readable text. */
export function getErrorMessage(error: unknown, fallback: string): string {
  const e = error as any;
  const raw = e?.data?.message ?? e?.response?.data?.message ?? e?.message;
  if (!raw) return fallback;
  try {
    const issues = JSON.parse(raw);
    if (Array.isArray(issues)) {
      return issues
        .map((i) => `${(i.path ?? []).join(".")}: ${i.message}`)
        .join(", ");
    }
  } catch {
    /* plain-text message */
  }
  return String(raw);
}
