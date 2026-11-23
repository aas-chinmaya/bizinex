// modules/sales/overview/api/sales-billing-overview.ts

import { baseApi } from "@/services/baseApi";

import type {
  OverviewFilterParams,
  SalesBillingOverview,
  SalesBillingOverviewResponse,
} from "../types/sales-billing-overview.types";

/** Backend endpoint – returns the sales billing overview payload */
const OVERVIEW_ENDPOINT = "/analytics/analytics";

/**
 * Normalize various possible response shapes into SalesBillingOverview.
 * Handles: { data: { overview: ... } }, { overview: ... }, nested wrappers, etc.
 */
function unwrapOverview(response: unknown): SalesBillingOverview {
  if (
    response &&
    typeof response === "object" &&
    "data" in response &&
    (response as SalesBillingOverviewResponse).data &&
    typeof (response as SalesBillingOverviewResponse).data === "object" &&
    "overview" in ((response as SalesBillingOverviewResponse).data as object)
  ) {
    return (response as SalesBillingOverviewResponse).data;
  }

  if (response && typeof response === "object" && "overview" in response) {
    return response as SalesBillingOverview;
  }

  const outer = (response as { data?: unknown })?.data;

  if (
    outer &&
    typeof outer === "object" &&
    "data" in (outer as object) &&
    (outer as SalesBillingOverviewResponse).data &&
    typeof (outer as SalesBillingOverviewResponse).data === "object" &&
    "overview" in ((outer as SalesBillingOverviewResponse).data as object)
  ) {
    return (outer as SalesBillingOverviewResponse).data;
  }

  if (outer && typeof outer === "object" && "overview" in (outer as object)) {
    return outer as SalesBillingOverview;
  }

  throw new Error("Invalid sales billing overview response");
}

/**
 * Build clean query string params.
 * Only includes defined values so the backend receives a tidy `?fromDate=...&toDate=...`
 */
function buildQueryParams(params?: OverviewFilterParams): Record<string, string | number> {
  if (!params) return {};

  const query: Record<string, string | number> = {};

  if (params.branchId) query.branchId = params.branchId;
  if (params.fromDate) query.fromDate = params.fromDate;
  if (params.toDate) query.toDate = params.toDate;
  if (params.financialYear) query.financialYear = params.financialYear;
  if (params.topLimit != null) query.topLimit = params.topLimit;

  return query;
}

export const salesBillingOverviewApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSalesBillingOverview: builder.query<
      SalesBillingOverview,
      OverviewFilterParams | undefined
    >({
      query: (params) => ({
        url: OVERVIEW_ENDPOINT,
        method: "GET",
        params: buildQueryParams(params), // ← properly sent as query string
      }),
      transformResponse: (response: unknown) => unwrapOverview(response),
      providesTags: [
        {
          type: "SalesBillingOverview" as const,
          id: "DASHBOARD",
        },
      ],
    }),
  }),
});

export const { useGetSalesBillingOverviewQuery } = salesBillingOverviewApi;
