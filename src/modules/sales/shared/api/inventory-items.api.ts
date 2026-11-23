
import { baseApi } from "@/services/baseApi";

import type {
  InventoryProduct,
  InventoryItemsResponse,
  InventoryProductResponse,
  StockAdjustmentPayload,
} from "../types/inventory-items.types";

const INVENTORY_ENDPOINT = "/inventory";

export interface InventoryQueryParams {
  page?: number;
  limit?: number;
  search?: string;
}

function unwrapItemsResponse(
  response: unknown
): InventoryItemsResponse {
  let current = response;

  while (current && typeof current === "object") {
    if ("success" in current && "data" in current) {
      const value = current as Record<string, unknown>;

      if (Array.isArray(value.data)) {
        return current as InventoryItemsResponse;
      }
    }

    if (!("data" in current)) break;

    current = (current as Record<string, unknown>).data;
  }

  throw new Error("Invalid inventory items response");
}

function unwrapOne(
  response: unknown
): InventoryProductResponse {
  const isProduct = (
    value: unknown
  ): value is InventoryProduct =>
    !!value &&
    typeof value === "object" &&
    "id" in value &&
    "itemName" in value;

  let current = response;

  while (current && typeof current === "object") {
    if (isProduct(current)) {
      return {
        success: true,
        message: "OK",
        data: current,
      };
    }

    if (!("data" in current)) break;

    current = (current as Record<string, unknown>).data;
  }

  throw new Error("Invalid inventory product response");
}

export const inventoryItemsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getInventoryItems: builder.query<
      InventoryItemsResponse,
      InventoryQueryParams
    >({
      query: ({ page = 1, limit = 10, search }) => ({
        url: `${INVENTORY_ENDPOINT}/products-and-services-with-inventory`,
        method: "GET",
        params: {
          page,
          limit,
          ...(search?.trim()
            ? { search: search.trim() }
            : {}),
        },
      }),

      transformResponse: (response: unknown) =>
        unwrapItemsResponse(response),

      providesTags: (result) =>
        result?.data.length
          ? [
              ...result.data.map(({ id }) => ({
                type: "Inventory" as const,
                id,
              })),
              { type: "Inventory" as const, id: "LIST" },
            ]
          : [{ type: "Inventory" as const, id: "LIST" }],
    }),

    addStock: builder.mutation<
      InventoryProductResponse,
      StockAdjustmentPayload
    >({
      query: (data) => ({
        url: `${INVENTORY_ENDPOINT}/add-stock`,
        method: "POST",
        data,
      }),

      transformResponse: (response: unknown) =>
        unwrapOne(response),

      invalidatesTags: [{ type: "Inventory", id: "LIST" }],
    }),

    deductStock: builder.mutation<
      InventoryProductResponse,
      StockAdjustmentPayload
    >({
      query: (data) => ({
        url: `${INVENTORY_ENDPOINT}/deduct-stock`,
        method: "POST",
        data,
      }),

      transformResponse: (response: unknown) =>
        unwrapOne(response),

      invalidatesTags: [{ type: "Inventory", id: "LIST" }],
    }),
  }),
});

export const {
  useGetInventoryItemsQuery,
  useAddStockMutation,
  useDeductStockMutation,
} = inventoryItemsApi;
