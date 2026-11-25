"use client";

import { useMemo, useState } from "react";

import type {
  CreateReturnPolicyBody,
  PickedItem,
  PolicyValues,
  RulePatch,
  WorkRule,
  ReturnPolicy,
  ReturnRule,
  RuleKind,
  UpdateReturnPolicyBody,
} from "../types";
import { DEFAULT_POLICY, toRulePayload } from "../utils/return-policy.mapper";

import { parseDays } from "../utils/parse-days";

type Work = Record<RuleKind, WorkRule[]>;
const KINDS: RuleKind[] = ["category", "product"];

const daysText = (n: number | null) => (n == null ? "" : String(n));

export const toWork = (rules: ReturnRule[]): WorkRule[] =>
  rules.map((base) => ({
    base,
    isReturnable: base.isReturnable,
    days: daysText(base.returnPeriodDays),
    isNew: false,
    removed: false,
  }));

const nextDays = (w: WorkRule): number | null =>
  w.isReturnable ? parseDays(w.days) ?? null : null;

const isChanged = (w: WorkRule) =>
  w.isReturnable !== w.base.isReturnable || nextDays(w) !== w.base.returnPeriodDays;

const defaultValues = (): PolicyValues => ({
  policyName: DEFAULT_POLICY.policyName,
  isReturnAllowed: DEFAULT_POLICY.isReturnAllowed,
  days: String(DEFAULT_POLICY.defaultReturnPeriodDays),
});

interface Args {
  policy: ReturnPolicy | null;
  categoryRules: ReturnRule[];
  productRules: ReturnRule[];
  create: (body: CreateReturnPolicyBody) => Promise<boolean>;
  update: (body: UpdateReturnPolicyBody) => Promise<boolean>;
}

/**
 * View mode / form mode for the whole policy.
 * All edits (policy fields, rule edits, added and removed rules) are staged here and
 * saved together:
 *  - no policy yet -> POST /create with the complete policy
 *  - policy exists -> PUT /update with required policy fields and changed rules
 */
export function useReturnPolicyForm({ policy, categoryRules, productRules, create, update }: Args) {
  const [editingPolicy, setEditingPolicy] = useState<ReturnPolicy | null>(null);
  const creating = !policy && !editingPolicy;
  const isForm = creating || Boolean(editingPolicy);

  const [values, setValues] = useState<PolicyValues>(defaultValues);
  const [work, setWork] = useState<Work>({ category: [], product: [] });
  const [showErrors, setShowErrors] = useState(false);

  const server: Record<RuleKind, ReturnRule[]> = { category: categoryRules, product: productRules };

  /** What the panels show: the working copy in form mode, the saved rules otherwise. */
  const rowsFor = (kind: RuleKind): WorkRule[] => (isForm ? work[kind] : toWork(server[kind]));
  const countFor = (kind: RuleKind) => rowsFor(kind).filter((w) => !w.removed).length;

  /* ------------------------------- mode changes ------------------------------ */

  const startEdit = () => {
    if (!policy) return;
    setValues({
      policyName: policy.policyName,
      isReturnAllowed: policy.isReturnAllowed,
      days: daysText(policy.defaultReturnPeriodDays),
    });
    setWork({ category: toWork(categoryRules), product: toWork(productRules) });
    setShowErrors(false);
    setEditingPolicy(policy);
  };

  const cancel = () => {
    setEditingPolicy(null);
    setShowErrors(false);
    if (!policy) {
      setValues(defaultValues());
      setWork({ category: [], product: [] });
    }
  };

  /** Back to a clean slate (after the policy was deleted). */
  const reset = () => {
    setEditingPolicy(null);
    setShowErrors(false);
    setValues(defaultValues());
    setWork({ category: [], product: [] });
  };

  /* --------------------------------- editing --------------------------------- */

  const setValue = <K extends keyof PolicyValues>(key: K, value: PolicyValues[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const patchRule = (kind: RuleKind, itemId: string, patch: RulePatch) =>
    setWork((prev) => ({
      ...prev,
      [kind]: prev[kind].map((w) => (w.base.itemId === itemId ? { ...w, ...patch } : w)),
    }));

  /** New rows disappear; saved rows are marked removed (and can be restored). */
  const toggleRemove = (kind: RuleKind, itemId: string) =>
    setWork((prev) => ({
      ...prev,
      [kind]: prev[kind].flatMap((w) => {
        if (w.base.itemId !== itemId) return [w];
        return w.isNew ? [] : [{ ...w, removed: !w.removed }];
      }),
    }));

  const addRules = (kind: RuleKind, items: PickedItem[], isReturnable: boolean, days: number | null) =>
    setWork((prev) => {
      const have = new Set(prev[kind].map((w) => w.base.itemId));
      const fresh: WorkRule[] = items
        .filter((i) => !have.has(i.itemId))
        .map((i) => ({
          base: { ...i, isReturnable, returnPeriodDays: days },
          isReturnable,
          days: daysText(days),
          isNew: true,
          removed: false,
        }));
      return { ...prev, [kind]: [...prev[kind], ...fresh] };
    });

  /* -------------------------------- validation ------------------------------- */

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!values.policyName.trim()) e.policyName = "Policy name is required";
    if (values.isReturnAllowed && parseDays(values.days) === undefined) {
      e.days = "Enter a whole number of days (0 or more)";
    }
    KINDS.forEach((kind) =>
      work[kind].forEach((w) => {
        if (!w.removed && w.isReturnable && parseDays(w.days) === undefined) {
          e[`${kind}:${w.base.itemId}`] = "Whole days, 0 or more";
        }
      })
    );
    return e;
  }, [values, work]);

  /* ------------------------------ what gets sent ----------------------------- */

  const changes = useMemo(() => {
    const fields = {
      policyName: values.policyName.trim(),
      isReturnAllowed: values.isReturnAllowed,
      defaultReturnPeriodDays: values.isReturnAllowed ? parseDays(values.days) ?? 0 : 0,
    };

    /**
     * Partial by default: only new and edited rules. If a saved rule was removed, the
     * remaining list for that kind is sent instead (there is no delete-one-rule endpoint).
     */
    const rulesToSend = (kind: RuleKind) => {
      const all = work[kind];
      const live = all.filter((w) => !w.removed);
      const hasRemoval = all.some((w) => w.removed && !w.isNew);
      const picked = hasRemoval ? live : live.filter((w) => w.isNew || isChanged(w));
      const send: ReturnRule[] = picked.map((w) => ({
        ...w.base,
        isReturnable: w.isReturnable,
        returnPeriodDays: nextDays(w),
      }));
      return { send, include: hasRemoval || send.length > 0 };
    };

    const cat = rulesToSend("category");
    const prod = rulesToSend("product");

    const patch: Partial<Omit<UpdateReturnPolicyBody, "id">> = {};
    if (editingPolicy) {
      if (fields.policyName !== editingPolicy.policyName) patch.policyName = fields.policyName;
      if (values.isReturnAllowed !== editingPolicy.isReturnAllowed) patch.isReturnAllowed = values.isReturnAllowed;
      if (fields.defaultReturnPeriodDays !== (editingPolicy.isReturnAllowed ? editingPolicy.defaultReturnPeriodDays ?? 0 : 0)) {
        patch.defaultReturnPeriodDays = fields.defaultReturnPeriodDays;
      }
    }
    if (cat.include) patch.categoryRules = cat.send.map((r) => toRulePayload("category", r));
    if (prod.include) patch.productRules = prod.send.map((r) => toRulePayload("product", r));

    return { patch, fields, cat: cat.send, prod: prod.send, dirty: Object.keys(patch).length > 0 };
  }, [values, work, editingPolicy]);

  const dirty = isForm && (creating || changes.dirty);

  /** Saves the form. `onInvalid` receives the section and item for the first validation error. */
  const submit = async (onInvalid?: (kind: RuleKind | null, itemId?: string) => void) => {
    setShowErrors(true);

    const keys = Object.keys(errors);
    if (keys.length > 0) {
      const [firstError] = keys;
      const separator = firstError.indexOf(":");
      if (separator < 0) onInvalid?.(null);
      else onInvalid?.(firstError.slice(0, separator) as RuleKind, firstError.slice(separator + 1));
      return false;
    }

    if (!editingPolicy) {
      const ok = await create({
        ...changes.fields,
        status: DEFAULT_POLICY.status,
        categoryRules: changes.cat.map((r) => toRulePayload("category", r)),
        productRules: changes.prod.map((r) => toRulePayload("product", r)),
      });
      if (ok) reset();
      return ok;
    }

    if (!changes.dirty) {
      cancel();
      return true;
    }

    if (policy?.id !== editingPolicy.id) return false;
    const { patch } = changes;
    const isReturnAllowed = patch.isReturnAllowed ?? policy.isReturnAllowed;
    const ok = await update({
      ...patch,
      id: policy.id,
      policyName: patch.policyName ?? policy.policyName,
      isReturnAllowed,
      defaultReturnPeriodDays: isReturnAllowed
        ? patch.defaultReturnPeriodDays ?? policy.defaultReturnPeriodDays ?? 0
        : 0,
    });
    if (ok) cancel();
    return ok;
  };

  return {
    creating,
    isForm,
    dirty,
    matchesSavedPolicy: !editingPolicy || editingPolicy.id === policy?.id,
    displayValues: isForm || !policy ? values : {
      policyName: policy.policyName,
      isReturnAllowed: policy.isReturnAllowed,
      days: daysText(policy.defaultReturnPeriodDays),
    },
    errors,
    showErrors,
    rowsFor,
    countFor,
    startEdit,
    cancel,
    reset,
    setValue,
    patchRule,
    toggleRemove,
    addRules,
    submit,
  };
}






