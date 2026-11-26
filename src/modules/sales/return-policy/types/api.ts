import type { ReturnPolicy } from "./policy";
import type { ReturnRule } from "./rules";

export interface ReturnPolicyData {
  policy: ReturnPolicy;
  categoryRules: ReturnRule[];
  productRules: ReturnRule[];
}

export interface RulePayload {
  id?: string;
  categoryId?: string;
  productId?: string;
  isReturnable: boolean;
  returnPeriodDays: number | null;
}

interface ReturnPolicyFields {
  policyName: string;
  isReturnAllowed: boolean;
  defaultReturnPeriodDays: number;
}

export interface CreateReturnPolicyBody extends ReturnPolicyFields {
  status: string;
  categoryRules: RulePayload[];
  productRules: RulePayload[];
}

export interface UpdateReturnPolicyBody extends Partial<ReturnPolicyFields> {
  id: string;
  categoryRules?: RulePayload[];
  productRules?: RulePayload[];
}
