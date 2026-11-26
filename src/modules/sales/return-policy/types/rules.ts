export type RuleKind = "category" | "product";

export interface PickedItem {
  itemId: string;
  name: string;
  sku: string;
  image?: string | null;
}

export interface ReturnRule extends PickedItem {
  id?: string;
  isReturnable: boolean;
  returnPeriodDays: number | null;
}

export interface WorkRule {
  base: ReturnRule;
  isReturnable: boolean;
  days: string;
  isNew: boolean;
  removed: boolean;
}

export type RulePatch = Partial<Pick<WorkRule, "isReturnable" | "days">>;
