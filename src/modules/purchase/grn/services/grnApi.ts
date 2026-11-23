import { baseApi } from "@/services/baseApi";
import type {
  GRN,
  GRNFilters,
  GRNListResponse,
  GRNPayload,
  GRNStatusPayload,
  POForGRN,
  ReceivedQtyMap,
} from "../types/grn.types";

const BASE = "/grn";

const PO_LIST_URL = "/purchase-order/getallPo";

// APIs sometimes return [..] and sometimes { data: [..] }
const unwrap = <T,>(res: any): T => (res && "data" in res ? res.data : res);

const clean = (f: Partial<GRNFilters>) =>
  Object.fromEntries(Object.entries(f).filter(([, v]) => v !== "" && v != null));

export const grnApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getGRNs: build.query<GRNListResponse, Partial<GRNFilters>>({
      query: (filters) => ({ url: `${BASE}/getallGRN`, params: clean(filters) }),
      providesTags: (res) => [
        ...(res?.data ?? []).map((g) => ({ type: "GRN" as const, id: g.id })),
        { type: "GRN" as const, id: "LIST" },
      ],
    }),

    getGRNById: build.query<GRN, string>({
      query: (id) => ({ url: `${BASE}/getGRN/${id}` }),
      transformResponse: (res: { data: GRN }) => res.data,
      providesTags: (_r, _e, id) => [{ type: "GRN", id }],
    }),

    createGRN: build.mutation<GRN, GRNPayload>({
      query: (data) => ({ url: `${BASE}/createGRN`, method: "POST", data }),
      transformResponse: (res: { data: GRN }) => res.data,
      invalidatesTags: [{ type: "GRN", id: "LIST" }],
    }),

    updateGRN: build.mutation<GRN, { id: string; data: GRNPayload }>({
      query: ({ id, data }) => ({ url: `${BASE}/updateGRN/${id}`, method: "PATCH", data }),
      transformResponse: (res: { data: GRN }) => res.data,
      invalidatesTags: (_r, _e, { id }) => [{ type: "GRN", id }, { type: "GRN", id: "LIST" }],
    }),

    changeGRNStatus: build.mutation<GRN, { id: string; data: GRNStatusPayload }>({
      query: ({ id, data }) => ({ url: `${BASE}/grn/${id}/status`, method: "PATCH", data }),
      transformResponse: (res: { data: GRN }) => res.data,
      invalidatesTags: (_r, _e, { id }) => [{ type: "GRN", id }, { type: "GRN", id: "LIST" }],
    }),

getApprovedPOs: build.query<POForGRN[], void>({
  query: () => ({
    url: PO_LIST_URL,
    params: { page: 1, limit: 100 },
  }),
  transformResponse: (res: any) =>
    unwrap<any[]>(res).filter((po) => po.status === "APPROVED"),
}),

    getReceivedQtyByPO: build.query<ReceivedQtyMap, string>({
      query: (purchaseOrderId) => ({
        url: `${BASE}/getallGRN`,
        params: { purchaseOrderId, grnStatus: "APPROVED", limit: 100 },
      }),
      transformResponse: (res: GRNListResponse) => {
        const map: ReceivedQtyMap = {};
        for (const g of res.data)
          for (const i of g.items ?? [])
            if (i.purchaseOrderItemId)
              map[i.purchaseOrderItemId] =
                (map[i.purchaseOrderItemId] ?? 0) + Number(i.acceptedQty);
        return map;
      },
      // refetches automatically when a GRN is approved (status change invalidates LIST)
      providesTags: [{ type: "GRN", id: "LIST" }],
    }),
  }),
});

export const {
  useGetGRNsQuery,
  useGetGRNByIdQuery,
  useCreateGRNMutation,
  useUpdateGRNMutation,
  useChangeGRNStatusMutation,
  useGetApprovedPOsQuery,
  useGetReceivedQtyByPOQuery,
} = grnApi;
