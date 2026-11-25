import { baseApi } from "@/services/baseApi";
import type {
  CreateReturnPolicyBody,
  ReturnPolicyData,
  UpdateReturnPolicyBody,
} from "../types";
import { mapReturnPolicyResponse } from "../utils/return-policy.mapper";

const ENDPOINT = "/return-policy";
const TAG = "ReturnPolicy" as const;

function isMissingPolicy(status: number | undefined, payload: unknown): boolean {
  if (status === 404) return true;
  const message = typeof payload === "string"
    ? payload
    : payload && typeof payload === "object" && "message" in payload
      ? payload.message
      : undefined;
  return typeof message === "string"
    && /\breturn policy not found[.!]?$/i.test(message.trim());
}

export const returnPolicyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /** Resolves to null when the backend says no policy exists yet. */
    getReturnPolicy: builder.query<ReturnPolicyData | null, void>({
      async queryFn(_arg, _api, _options, baseQuery) {
        const result = await baseQuery({ url: ENDPOINT + "/get", method: "GET" });
        if (result.error) {
          return isMissingPolicy(result.error.status, result.error.data)
            ? { data: null }
            : { error: result.error };
        }
        const payload = result.data;
        if (payload && typeof payload === "object" && "success" in payload && payload.success === false) {
          return isMissingPolicy(undefined, payload) ? { data: null } : { error: { data: payload } };
        }
        return { data: mapReturnPolicyResponse(payload) };
      },
      providesTags: () => [TAG],
    }),

    createReturnPolicy: builder.mutation<unknown, CreateReturnPolicyBody>({
      query: (body) => ({ url: `${ENDPOINT}/create`, method: "POST", data: body }),
      invalidatesTags: [TAG],
    }),

    updateReturnPolicy: builder.mutation<unknown, UpdateReturnPolicyBody>({
      query: (body) => ({ url: `${ENDPOINT}/update`, method: "PUT", data: body }),
      invalidatesTags: [TAG],
    }),

    /** No body: the backend deletes the current policy. */
    deleteReturnPolicy: builder.mutation<unknown, void>({
      query: () => ({ url: `${ENDPOINT}/delete`, method: "DELETE" }),
      invalidatesTags: [TAG],
    }),
  }),
});

export const {
  useGetReturnPolicyQuery,
  useCreateReturnPolicyMutation,
  useUpdateReturnPolicyMutation,
  useDeleteReturnPolicyMutation,
} = returnPolicyApi;




