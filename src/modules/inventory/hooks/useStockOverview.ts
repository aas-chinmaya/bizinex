"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchStockOverview, selectStockOverview } from "../store/stock-overview.slice";
import type {
  StockOverviewFilters,
  StockOverviewQuery,
} from "../types/stock-overview.types";

export function useStockOverview({
  page,
  limit,
  search,
  filters,
}: StockOverviewQuery) {
  const dispatch = useAppDispatch();
  const { products, total, status, error } =
    useAppSelector(selectStockOverview);
  const category = filters.category;
  const brand = filters.brand;
  const stockStatus = filters.status;

  const refresh = useCallback(() => {
    const query: StockOverviewQuery = {
      page,
      limit,
      search,
      filters: {
        ...(category ? { category } : {}),
        ...(brand ? { brand } : {}),
        ...(stockStatus ? { status: stockStatus } : {}),
      } satisfies StockOverviewFilters,
    };
    void dispatch(fetchStockOverview(query));
  }, [brand, category, dispatch, limit, page, search, stockStatus]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    products,
    total,
    loading: status === "idle" || status === "loading",
    error,
    refresh,
  };
}
