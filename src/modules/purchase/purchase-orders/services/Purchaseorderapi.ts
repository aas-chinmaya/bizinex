import { baseApi } from "@/services/baseApi";
import type {
  CreatePurchaseOrderPayload,
  PurchaseOrderListParams,
  PurchaseOrderListResponse,
  PurchaseOrderResponse,
} from "@/modules/purchase/purchase-orders/types/Purchaseorder.types";

const BASE = "/purchase-order";

export interface UnitOption {
  id: string;
  unitName: string;
  shortName: string;
}

export const getApiErrorMessage = (err: unknown): string => {
  const e = err as { data?: { message?: string } | string; message?: string };
  if (typeof e?.data === "string") return e.data;
  return e?.data?.message || e?.message || "Something went wrong. Try again.";
};

export const purchaseOrderApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getPurchaseOrders: build.query<PurchaseOrderListResponse, PurchaseOrderListParams | void>({
      query: (params) => ({ url: `${BASE}/getallPo`, params: params ?? undefined }),
      providesTags: (res) => [
        { type: "PurchaseOrder", id: "LIST" },
        ...(res?.data ?? []).map((po) => ({ type: "PurchaseOrder" as const, id: po.id })),
      ],
    }),

    getPurchaseOrderById: build.query<PurchaseOrderResponse, string>({
      query: (id) => ({ url: `${BASE}/getPo/${id}` }),
      providesTags: (_r, _e, id) => [{ type: "PurchaseOrder", id }],
    }),

    createPurchaseOrder: build.mutation<PurchaseOrderResponse, CreatePurchaseOrderPayload>({
      query: (data) => ({ url: `${BASE}/createPo`, method: "POST", data }),
      invalidatesTags: [{ type: "PurchaseOrder", id: "LIST" }],
    }),

    updatePurchaseOrder: build.mutation<
      PurchaseOrderResponse,
      { id: string; data: CreatePurchaseOrderPayload }
    >({
      query: ({ id, data }) => ({ url: `${BASE}/updatePo/${id}`, method: "PATCH", data }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: "PurchaseOrder", id },
        { type: "PurchaseOrder", id: "LIST" },
      ],
    }),

    submitPurchaseOrder: build.mutation<PurchaseOrderResponse, string>({
      query: (id) => ({ url: `${BASE}/submit/${id}`, method: "POST" }),
      invalidatesTags: (_r, _e, id) => [{ type: "PurchaseOrder", id }, { type: "PurchaseOrder", id: "LIST" }],
    }),

    approvePurchaseOrder: build.mutation<PurchaseOrderResponse, string>({
      query: (id) => ({ url: `${BASE}/approve/${id}`, method: "POST" }),
      invalidatesTags: (_r, _e, id) => [{ type: "PurchaseOrder", id }, { type: "PurchaseOrder", id: "LIST" }],
    }),

    rejectPurchaseOrder: build.mutation<PurchaseOrderResponse, { id: string; reason: string }>({
      query: ({ id, reason }) => ({ url: `${BASE}/reject/${id}`, method: "POST", data: { reason } }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "PurchaseOrder", id }, { type: "PurchaseOrder", id: "LIST" }],
    }),

    cancelPurchaseOrder: build.mutation<PurchaseOrderResponse, { id: string; reason: string }>({
      query: ({ id, reason }) => ({
        url: `${BASE}/cancel/${id}`,
        method: "POST",
        data: { reason },
      }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: "PurchaseOrder", id },
        { type: "PurchaseOrder", id: "LIST" },
      ],
    }),

    getVendorOptions: build.query<{ id: string; code: string; name: string }[], void>({
      query: () => ({
        url: "/vendor/tenant",
        params: { page: 1, limit: 50, search: "" },
      }),
      transformResponse: (res: {
        data: { id: string; vendorCode: string; vendorName: string; status: string }[];
      }) =>
        res.data
          .filter((v) => v.status === "ACTIVE")
          .map((v) => ({ id: v.id, code: v.vendorCode, name: v.vendorName.trim() })),
    }),
    getProductOptions: build.query<{ id: string; code: string; name: string }[], void>({
      query: () => ({
        url: "/products/getall",
        params: { page: 1, limit: 100, search: "" },
      }),
      transformResponse: (res: {
        data: { data: { id: string; itemCode: string; itemName: string }[] };
      }) =>
        res.data.data.map((p) => ({
          id: p.id,
          code: p.itemCode,
          name: p.itemName.trim(),
        })),
    }),
    getServiceOptions: build.query<
      { id: string; code: string; name: string; sacCode: string | null }[],
      void
    >({
      query: () => ({
        url: "/services/getall",
        params: { page: 1, limit: 100, search: "" },
      }),
      transformResponse: (res: {
        data: { id: string; serviceCode: string; serviceName: string; sacCode?: string | null }[];
      }) =>
        res.data.map((s) => ({
          id: s.id,
          code: s.serviceCode,
          name: s.serviceName.trim(),
          sacCode: s.sacCode ?? null,
        })),
    }),
    getUnitOptions: build.query<UnitOption[], void>({
      query: () => ({
        url: "/units/getall",
        params: { page: 1, limit: 100 }, // higher limit so the dropdown isn't cut off at 10
      }),
      transformResponse: (res: {
        data: { data: (UnitOption & { status: boolean })[] };
      }) => res.data.data.filter((u) => u.status),
    }),
  }),
});

export const {
  useGetPurchaseOrdersQuery,
  useGetPurchaseOrderByIdQuery,
  useCreatePurchaseOrderMutation,
  useUpdatePurchaseOrderMutation,
  useSubmitPurchaseOrderMutation,
  useApprovePurchaseOrderMutation,
  useRejectPurchaseOrderMutation,
  useCancelPurchaseOrderMutation,
  useGetVendorOptionsQuery,
  useGetProductOptionsQuery,
  useGetServiceOptionsQuery,
  useLazyGetPurchaseOrderByIdQuery,
  useGetUnitOptionsQuery,
} = purchaseOrderApi;