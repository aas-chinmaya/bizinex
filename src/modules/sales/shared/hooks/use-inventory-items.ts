"use client";

import { useMemo } from "react";
import { useGetInventoryItemsQuery } from "@/modules/sales/shared/api/inventory-items.api";
import { mapApiItemToSelected } from "@/modules/sales/shared/utils/map-api-item-to-selected";
import type { SelectedItem } from "@/modules/sales/shared/types/selected-item";

export type UseInventoryItemsParams = {
  search?: string;
  page?: number;
  limit?: number;
  /** When false, skip the query (e.g. dropdown closed) */
  enabled?: boolean;
};

export function useInventoryItems(params: UseInventoryItemsParams = {}) {
  const {
    search = "",
    page = 1,
    limit = 50,
    enabled = true,
  } = params;

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetInventoryItemsQuery(
    {
      page,
      limit,
      ...(search.trim() ? { search: search.trim() } : {}),
    },
    { skip: !enabled },
  );

  const items = useMemo<SelectedItem[]>(() => {
    const rows = data?.data ?? [];
    return rows.map(mapApiItemToSelected);
  }, [data]);

  const getItemById = (itemId: string): SelectedItem | null => {
    return items.find((entry) => entry.id === itemId) ?? null;
  };

  return {
    items,
    count: data?.count ?? { products: 0, services: 0 },
    pagination: data?.pagination ?? null,
    getItemById,
    loading: isLoading,
    fetching: isFetching,
    error: isError ? error : null,
    refetch,
  };
}
