export interface ReturnPolicy {
  id: string;
  policyName: string;
  isReturnAllowed: boolean;
  defaultReturnPeriodDays: number | null;
  status: string;
}

export interface PolicyFormValues {
  policyName: string;
  isReturnAllowed: boolean;
  defaultReturnPeriodDays: number | null;
}

export interface PolicyValues {
  policyName: string;
  isReturnAllowed: boolean;
  days: string;
}
