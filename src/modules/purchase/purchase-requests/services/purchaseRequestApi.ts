import { baseApi } from "@/services/baseApi";

import type {
  CreatePurchaseRequestPayload,
  UpdatePurchaseRequestPayload,
  UpdateStatusPayload,
  PurchaseRequestStatus,
  PurchaseRequestListParams,
  PurchaseRequestListResponse,
  PurchaseRequestResponse,
  ProductListResponse,
  ProductListParams,
} from "../types/purchaseRequest.types";

const PURCHASE_REQUEST_URL = "/purchase-requests";

const invalidateRequest = (id: string) => [
  { type: "PurchaseRequest" as const, id },
  { type: "PurchaseRequests" as const, id: "LIST" },
];

export const purchaseRequestApi = baseApi.injectEndpoints({
  endpoints: (builder) => {
    const statusMutation = <Arg>(
      toRequest: (arg: Arg) => {
        id: string;
        status: PurchaseRequestStatus;
        remarks?: string;
      }
    ) =>
      builder.mutation<PurchaseRequestResponse, Arg>({
        query: (arg) => {
          const { id, status, remarks } = toRequest(arg);

          return {
            url: `${PURCHASE_REQUEST_URL}/status/${id}`,
            method: "PATCH",
            data: { status, remarks },
          };
        },
        invalidatesTags: (_r, _e, arg) => invalidateRequest(toRequest(arg).id),
      });

    return {
      // GET /products/getall - Fetch products for dropdown
      getProducts: builder.query<
        ProductListResponse,
        ProductListParams | void
      >({
        query: (params) => ({
          url: "/products/getall",
          method: "GET",
          params: params ?? { page: 1, limit: 100, search: "" },
        }),
      }),

      // GET /purchase-requests/gettallReq
      getPurchaseRequests: builder.query<
        PurchaseRequestListResponse,
        PurchaseRequestListParams | void
      >({
        query: (params) => ({
          url: `${PURCHASE_REQUEST_URL}/gettallReq`,
          method: "GET",
          params: params || undefined,
        }),
        providesTags: (result) => [
          { type: "PurchaseRequests" as const, id: "LIST" },
          ...(result?.data || []).map((request) => ({
            type: "PurchaseRequest" as const,
            id: request.id,
          })),
        ],
      }),

      // GET /purchase-requests/getReq/:id
      getPurchaseRequestById: builder.query<PurchaseRequestResponse, string>({
        query: (id) => ({
          url: `${PURCHASE_REQUEST_URL}/getReq/${id}`,
          method: "GET",
        }),
        providesTags: (_r, _e, id) => [{ type: "PurchaseRequest", id }],
      }),

      // POST /purchase-requests/createReq
      createPurchaseRequest: builder.mutation<
        PurchaseRequestResponse,
        CreatePurchaseRequestPayload
      >({
        query: (data) => ({
          url: `${PURCHASE_REQUEST_URL}/createReq`,
          method: "POST",
          data,
        }),
        invalidatesTags: [{ type: "PurchaseRequests", id: "LIST" }],
      }),

      // PUT /purchase-requests/updateReq/:id   (DRAFT only)
      updatePurchaseRequest: builder.mutation<
        PurchaseRequestResponse,
        { id: string; data: UpdatePurchaseRequestPayload }
      >({
        query: ({ id, data }) => ({
          url: `${PURCHASE_REQUEST_URL}/updateReq/${id}`,
          method: "PUT",
          data,
        }),
        invalidatesTags: (_r, _e, { id }) => invalidateRequest(id),
      }),

      // PATCH /purchase-requests/status/:id   (generic)
      updatePurchaseRequestStatus: builder.mutation<
        PurchaseRequestResponse,
        { id: string } & UpdateStatusPayload
      >({
        query: ({ id, status, remarks }) => ({
          url: `${PURCHASE_REQUEST_URL}/status/${id}`,
          method: "PATCH",
          data: { status, remarks },
        }),
        invalidatesTags: (_r, _e, { id }) => invalidateRequest(id),
      }),

      // DRAFT -> PENDING_APPROVAL
      submitPurchaseRequest: statusMutation<string>((id) => ({
        id,
        status: "PENDING_APPROVAL",
      })),

      // PENDING_APPROVAL -> APPROVED
      approvePurchaseRequest: statusMutation<{ id: string; remarks?: string }>(
        ({ id, remarks }) => ({ id, status: "APPROVED", remarks })
      ),

      // PENDING_APPROVAL -> REJECTED   (remarks required by the backend)
      rejectPurchaseRequest: statusMutation<{ id: string; remarks: string }>(
        ({ id, remarks }) => ({ id, status: "REJECTED", remarks })
      ),

      // DRAFT | PENDING_APPROVAL | REJECTED -> CANCELLED
      cancelPurchaseRequest: statusMutation<string>((id) => ({
        id,
        status: "CANCELLED",
      })),
    };
  },
});

export const {
  useGetPurchaseRequestsQuery,
  useGetPurchaseRequestByIdQuery,
  useCreatePurchaseRequestMutation,
  useUpdatePurchaseRequestMutation,
  useUpdatePurchaseRequestStatusMutation,
  useSubmitPurchaseRequestMutation,
  useApprovePurchaseRequestMutation,
  useRejectPurchaseRequestMutation,
  useCancelPurchaseRequestMutation,
  useGetProductsQuery,
} = purchaseRequestApi;