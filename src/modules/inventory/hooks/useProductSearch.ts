"use client";

import { useEffect, useState } from "react";
import { stockAdjustmentService } from "../services/stock-adjustment.service";
import type { InventoryProductOption } from "../types/stock-adjustment.types";
import { getErrorMessage } from "../utils/stock-adjustment";

export function useProductSearch(query: string, enabled = true) {
  const [searchResult, setSearchResult] = useState<{
    query: string | null;
    products: InventoryProductOption[];
    loading: boolean;
    error: string | null;
  }>({
    query: null,
    products: [],
    loading: false,
    error: null,
  });

  useEffect(() => {
    const search = query.trim();
    let active = true;

    if (!enabled) {
      return () => {
        active = false;
      };
    }

    const timeoutId = window.setTimeout(
      async () => {
        setSearchResult({
          query: search,
          products: [],
          loading: true,
          error: null,
        });

        try {
          const result = await stockAdjustmentService.searchProducts(search);
          if (active) {
            setSearchResult({
              query: search,
              products: result,
              loading: false,
              error: null,
            });
          }
        } catch (requestError) {
          if (active) {
            setSearchResult({
              query: search,
              products: [],
              loading: false,
              error: getErrorMessage(
                requestError,
                "Unable to search products.",
              ),
            });
          }
        }
      },
      search.length === 0 ? 0 : 300,
    );

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [enabled, query]);

  const hasCurrentSearch = searchResult.query === query.trim();
  return {
    products: enabled && hasCurrentSearch ? searchResult.products : [],
    loading: enabled && (!hasCurrentSearch || searchResult.loading),
    error: enabled && hasCurrentSearch ? searchResult.error : null,
  };
}
