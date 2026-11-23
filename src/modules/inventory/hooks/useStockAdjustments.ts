"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  createStockAdjustment,
  fetchStockAdjustments,
} from "../store/stock-adjustment.slice";
import type { CreateStockAdjustmentPayload } from "../types/stock-adjustment.types";

export function useStockAdjustments({ fetchOnMount = true } = {}) {
  const dispatch = useAppDispatch();
  const records = useAppSelector((state) => state.stockAdjustments.records);
  const status = useAppSelector((state) => state.stockAdjustments.status);
  const saving = useAppSelector((state) => state.stockAdjustments.saving);
  const error = useAppSelector((state) => state.stockAdjustments.error);

  const refresh = useCallback(() => {
    void dispatch(fetchStockAdjustments());
  }, [dispatch]);

  useEffect(() => {
    if (fetchOnMount) refresh();
  }, [fetchOnMount, refresh]);

  const save = useCallback(
    async (payload: CreateStockAdjustmentPayload) => {
      await dispatch(createStockAdjustment(payload)).unwrap();
    },
    [dispatch],
  );

  return {
    records,
    loading: status === "loading" || status === "idle",
    saving,
    error,
    refresh,
    save,
  };
}
