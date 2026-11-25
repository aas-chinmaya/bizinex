"use client";

import { useCallback, useRef, useState } from "react";
import {
  useCreateReturnPolicyMutation,
  useDeleteReturnPolicyMutation,
  useGetReturnPolicyQuery,
  useUpdateReturnPolicyMutation,
} from "../api/return-policy.api";
import type { CreateReturnPolicyBody, ReturnRule, UpdateReturnPolicyBody } from "../types";

const NO_RULES: ReturnRule[] = [];

export function useReturnPolicy() {
  const { data, error, isFetching, refetch } = useGetReturnPolicyQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const [createMutation] = useCreateReturnPolicyMutation();
  const [updateMutation] = useUpdateReturnPolicyMutation();
  const [deleteMutation] = useDeleteReturnPolicyMutation();
  const [saving, setSaving] = useState(false);
  const [awaitingRefresh, setAwaitingRefresh] = useState(false);
  const lock = useRef(false);

  const policy = data?.policy ?? null;
  const ready = data !== undefined;
  const refreshRequired = awaitingRefresh || policy === null;
  const canWrite = ready && !(refreshRequired && (error || isFetching));

  const write = useCallback(async (task: () => Promise<unknown>) => {
    if (lock.current || !canWrite) return false;
    lock.current = true;
    setSaving(true);
    try {
      const response = await task();
      if (response && typeof response === "object" && "success" in response && response.success === false) {
        return false;
      }
      const result = await refetch();
      setAwaitingRefresh(Boolean(result.error));
      return true;
    } catch {
      return false;
    } finally {
      lock.current = false;
      setSaving(false);
    }
  }, [canWrite, refetch]);

  const create = (body: CreateReturnPolicyBody) =>
    policy ? Promise.resolve(false) : write(() => createMutation(body).unwrap());

  const update = (body: UpdateReturnPolicyBody) =>
    policy?.id === body.id ? write(() => updateMutation(body).unwrap()) : Promise.resolve(false);

  const remove = () => policy ? write(() => deleteMutation().unwrap()) : Promise.resolve(false);

  return {
    policy,
    categoryRules: data?.categoryRules ?? NO_RULES,
    productRules: data?.productRules ?? NO_RULES,
    canWrite,
    saving,
    create,
    update,
    remove,
  };
}



