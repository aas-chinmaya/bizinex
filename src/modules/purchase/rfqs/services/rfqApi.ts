import { baseApi } from "@/services/baseApi";

import type {
    CreateRFQPayload,
    MarkInvitationFailedPayload,
    MarkInvitationSentPayload,
    RFQListParams,
    RFQListResponse,
    RFQResponse,
} from "../types/rfq.types";

const RFQ_URL = "/rfq";

interface TenantVendor {
    id: string;
    vendorName?: string;
    name?: string;
    vendorEmail?: string | null;
    email?: string | null;
}

export const rfqApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getRFQList: builder.query<RFQListResponse, RFQListParams | void>({
            query: (params) => ({
                url: `${RFQ_URL}/getrfqlist`,
                method: "GET",
                params: params ?? { page: 1, limit: 10 },
            }),
            providesTags: (result) => [
                { type: "RFQs" as const, id: "LIST" },
                ...(result?.data ?? []).map((rfq) => ({
                    type: "RFQ" as const,
                    id: rfq.id,
                })),
            ],
        }),

        getRFQById: builder.query<RFQResponse, string>({
            query: (id) => ({
                url: `${RFQ_URL}/getrfq/${id}`,
                method: "GET",
            }),
            providesTags: (_result, _error, id) => [
                { type: "RFQ" as const, id },
            ],
        }),

        createRFQ: builder.mutation<RFQResponse, CreateRFQPayload>({
            query: (data) => ({
                url: `${RFQ_URL}/createrfq`,
                method: "POST",
                data,
            }),
            invalidatesTags: [{ type: "RFQs", id: "LIST" }],
        }),

        markInvitationSent: builder.mutation<
            RFQResponse,
            MarkInvitationSentPayload
        >({
            query: ({ rfqId, invitationId }) => ({
                url: `${RFQ_URL}/vendors/${rfqId}/sent/${invitationId}`,
                method: "PATCH",
            }),
            invalidatesTags: (_result, _error, { rfqId }) => [
                { type: "RFQ", id: rfqId },
                { type: "RFQs", id: "LIST" },
            ],
        }),

        markInvitationFailed: builder.mutation<
            RFQResponse,
            MarkInvitationFailedPayload
        >({
            query: ({ rfqId, invitationId, failureReason }) => ({
                url: `${RFQ_URL}/vendors/${rfqId}/failed/${invitationId}`,
                method: "PATCH",
                data: { failureReason },
            }),
            invalidatesTags: (_result, _error, { rfqId }) => [
                { type: "RFQ", id: rfqId },
                { type: "RFQs", id: "LIST" },
            ],
        }),

        cancelRFQ: builder.mutation<RFQResponse, string>({
            query: (id) => ({
                url: `${RFQ_URL}/cancel/${id}`,
                method: "PATCH",
            }),
            invalidatesTags: (_result, _error, id) => [
                { type: "RFQ", id },
                { type: "RFQs", id: "LIST" },
            ],
        }),


        getTenantVendorsForRFQ: builder.query<
            {
                success: boolean;
                data:
                | TenantVendor[]
                | {
                    data?: TenantVendor[];
                    vendors?: TenantVendor[];
                };
            },
            void
        >({
            query: () => ({
                url: "/vendor/tenant",
                method: "GET",
                params: {
                    page: 1,
                    limit: 100,
                },
            }),
        }),

    }),
});

export const {
    useGetRFQListQuery,
    useGetRFQByIdQuery,
    useCreateRFQMutation,
    useMarkInvitationSentMutation,
    useMarkInvitationFailedMutation,
    useCancelRFQMutation,
    useGetTenantVendorsForRFQQuery,
    useLazyGetRFQByIdQuery,
} = rfqApi;