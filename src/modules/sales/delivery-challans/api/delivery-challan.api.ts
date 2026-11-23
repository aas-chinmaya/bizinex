/**
 * Delivery Challan API — RTK Query
 * --------------------------------
 * Backend routes (mounted at /api/v1/delivery-challans):
 *   POST   /create
 *   GET    /list
 *   GET    /:id
 *   PATCH  /:id
 *   POST   /:id/issue
 *   POST   /:id/receive
 *   DELETE /:id
 *
 * Note: stock-out-completed is ignored (inventory handles that separately).
 */

import { baseApi } from "@/services/baseApi";

import type {
  CreateDeliveryChallanPayload,
  DeliveryChallan,
  DeliveryChallanListParams,
  DeliveryChallanListResponse,
  DeliveryChallanReceivePayload,
  DeliveryChallanResponse,
  UpdateDeliveryChallanPayload,
} from "../types/delivery-challan.types";

const ENDPOINT = "/delivery-challan";

function unwrapList(response: unknown): DeliveryChallanListResponse {
  if (
    response &&
    typeof response === "object" &&
    "data" in response &&
    Array.isArray((response as DeliveryChallanListResponse).data)
  ) {
    const r = response as DeliveryChallanListResponse;
    const total =
      r.total ??
      r.pagination?.total ??
      (Array.isArray(r.data) ? r.data.length : 0);
    const page = r.page ?? r.pagination?.page ?? 1;
    const limit = r.limit ?? r.pagination?.limit ?? 20;
    const totalPages =
      r.totalPages ??
      r.pagination?.totalPages ??
      Math.max(1, Math.ceil(total / (limit || 1)));
    return {
      success: r.success ?? true,
      message: r.message,
      data: r.data,
      total,
      page,
      limit,
      totalPages,
    };
  }

  if (Array.isArray(response)) {
    return {
      success: true,
      message: "OK",
      data: response as DeliveryChallan[],
      total: response.length,
      page: 1,
      limit: response.length || 20,
      totalPages: 1,
    };
  }

  return {
    success: true,
    message: "OK",
    data: [],
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
  };
}

function unwrapOne(response: unknown): DeliveryChallanResponse {
  if (
    response &&
    typeof response === "object" &&
    "data" in response &&
    (response as DeliveryChallanResponse).data &&
    typeof (response as DeliveryChallanResponse).data === "object" &&
    "id" in ((response as DeliveryChallanResponse).data as object)
  ) {
    return response as DeliveryChallanResponse;
  }

  if (response && typeof response === "object" && "id" in response) {
    return {
      success: true,
      message: "OK",
      data: response as DeliveryChallan,
    };
  }

  const inner = (response as { data?: unknown })?.data;
  if (inner && typeof inner === "object" && "id" in (inner as object)) {
    return {
      success: true,
      message: "OK",
      data: inner as DeliveryChallan,
    };
  }

  return {
    success: false,
    message: "Invalid response",
    data: null as unknown as DeliveryChallan,
  };
}

export const deliveryChallanApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listDeliveryChallans: builder.query<
      DeliveryChallanListResponse,
      DeliveryChallanListParams | void
    >({
      query: (params) => ({
        url: `${ENDPOINT}/list`,
        method: "GET",
        params: params || {},
      }),
      transformResponse: unwrapList,
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({
                type: "DeliveryChallans" as const,
                id,
              })),
              { type: "DeliveryChallans", id: "LIST" },
            ]
          : [{ type: "DeliveryChallans", id: "LIST" }],
    }),

    getDeliveryChallan: builder.query<DeliveryChallanResponse, string>({
      query: (id) => ({
        url: `${ENDPOINT}/${id}`,
        method: "GET",
      }),
      transformResponse: unwrapOne,
      providesTags: (_r, _e, id) => [{ type: "DeliveryChallans", id }],
    }),

    /**
     * IMPORTANT: this project's baseApi uses an axios-style baseQuery.
     * Request payload must be passed as `data` (NOT `body`).
     * Using `body` sends an empty request → backend 500 and empty Payload in Network.
     * Same pattern as invoices + credit-notes.
     */
    createDeliveryChallan: builder.mutation<
      DeliveryChallanResponse,
      CreateDeliveryChallanPayload
    >({
      query: (data) => ({
        url: `${ENDPOINT}/create`,
        method: "POST",
        data,
      }),
      transformResponse: unwrapOne,
      invalidatesTags: [{ type: "DeliveryChallans", id: "LIST" }],
    }),

    /** Backend uses PATCH /:id — only DRAFT can be updated */
    updateDeliveryChallan: builder.mutation<
      DeliveryChallanResponse,
      { id: string; data: UpdateDeliveryChallanPayload }
    >({
      query: ({ id, data }) => ({
        url: `${ENDPOINT}/${id}`,
        method: "PATCH",
        data,
      }),
      transformResponse: unwrapOne,
      invalidatesTags: (_r, _e, { id }) => [
        { type: "DeliveryChallans", id },
        { type: "DeliveryChallans", id: "LIST" },
      ],
    }),

    /** DRAFT → ISSUED */
    issueDeliveryChallan: builder.mutation<DeliveryChallanResponse, string>({
      query: (id) => ({
        url: `${ENDPOINT}/${id}/issue`,
        method: "POST",
        data: {},
      }),
      transformResponse: unwrapOne,
      invalidatesTags: (_r, _e, id) => [
        { type: "DeliveryChallans", id },
        { type: "DeliveryChallans", id: "LIST" },
      ],
    }),

    /** Receive delivery challan */
    receiveDeliveryChallan: builder.mutation<
      DeliveryChallanResponse,
      { id: string; data: DeliveryChallanReceivePayload }
    >({
      query: ({ id, data }) => ({
        url: `${ENDPOINT}/${id}/receive`,
        method: "POST",
        data,
      }),
      transformResponse: unwrapOne,
      invalidatesTags: (_r, _e, { id }) => [
        { type: "DeliveryChallans", id },
        { type: "DeliveryChallans", id: "LIST" },
      ],
    }),

    /** Only DRAFT can be deleted */
    deleteDeliveryChallan: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `${ENDPOINT}/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "DeliveryChallans", id: "LIST" }],
    }),
  }),
});

export const {
  useListDeliveryChallansQuery,
  useGetDeliveryChallanQuery,
  useCreateDeliveryChallanMutation,
  useUpdateDeliveryChallanMutation,
  useIssueDeliveryChallanMutation,
  useReceiveDeliveryChallanMutation,
  useDeleteDeliveryChallanMutation,
} = deliveryChallanApi;
