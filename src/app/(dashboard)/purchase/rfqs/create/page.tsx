"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  useCreateRFQMutation,
  useGetTenantVendorsForRFQQuery,
} from "@/modules/purchase/rfqs/services/rfqApi";
import {
  useGetPurchaseRequestsQuery,
  useGetPurchaseRequestByIdQuery,
} from "@/modules/purchase/purchase-requests/services/purchaseRequestApi";
import type { PurchaseRequest } from "@/modules/purchase/purchase-requests/types/purchaseRequest.types";
import RFQSection from "@/modules/purchase/rfqs/components/Rfqsection";
import VendorSelectionSection, {type RFQVendor,} from "@/modules/purchase/rfqs/components/Vendorselectionsection";
import QuotationDetailsSection, {initialQuotationDetails, type QuotationDetails,} from "@/modules/purchase/rfqs/components/Quotationselectionsection";

interface TenantVendor {
  id?: string;
  vendorId?: string;
  vendorName?: string;
  name?: string;
  vendorEmail?: string | null;
  email?: string | null;
}

type VendorPayload =
  | TenantVendor[]
  | { data?: TenantVendor[]; vendors?: TenantVendor[] }
  | undefined;

const getErrorMessage = (error: unknown) => {
  const apiError = error as { data?: { message?: string }; error?: string };
  return apiError?.data?.message || apiError?.error || "Unable to create the RFQ.";
};

const optionalFields = (details: QuotationDetails) => {
  const keys = [
    "deliveryAddress",
    "paymentTerms",
    "deliveryTerms",
    "termsAndConditions",
    "notes",
  ] as const;

  return Object.fromEntries(
    keys
      .map((key) => [key, details[key].trim()] as const)
      .filter(([, value]) => value)
  );
};

export default function CreateRFQPage() {
  const router = useRouter();

  const [purchaseRequestId, setPurchaseRequestId] = useState("");
  const [selectedVendorIds, setSelectedVendorIds] = useState<string[]>([]);
  const [details, setDetails] = useState<QuotationDetails>(
    initialQuotationDetails
  );
  const [error, setError] = useState("");

  const {
    data: purchaseRequestsResponse,
    isLoading: isLoadingRequests,
    isError: requestsError,
  } = useGetPurchaseRequestsQuery({ page: 1, limit: 100, status: "APPROVED" });

  const {
    data: vendorsResponse,
    isLoading: isLoadingVendors,
    isError: vendorsError,
  } = useGetTenantVendorsForRFQQuery();

  const { data: purchaseRequestResponse, isLoading: isLoadingRequestDetails } =
    useGetPurchaseRequestByIdQuery(purchaseRequestId, {
      skip: !purchaseRequestId,
    });

  const [createRFQ, { isLoading: isCreating }] = useCreateRFQMutation();

  const approvedRequests = (purchaseRequestsResponse?.data ?? []).filter(
    (request) => request.status === "APPROVED"
  );

  // Supports either { data: [...] } or { data: { data: [...] } }.
  const vendorPayload = vendorsResponse?.data as VendorPayload;
  const rawVendors: TenantVendor[] = Array.isArray(vendorPayload)
    ? vendorPayload
    : vendorPayload?.data ?? vendorPayload?.vendors ?? [];

  const vendors: RFQVendor[] = rawVendors
    .map((vendor) => ({
      id: vendor.id ?? vendor.vendorId ?? "",
      name: vendor.vendorName ?? vendor.name ?? "",
      email: vendor.vendorEmail ?? vendor.email ?? null,
    }))
    .filter((vendor) => vendor.id && vendor.name);

  const selectedRequest: PurchaseRequest | undefined =
    purchaseRequestResponse?.data;

  const toggleVendor = (vendorId: string) =>
    setSelectedVendorIds((current) =>
      current.includes(vendorId)
        ? current.filter((id) => id !== vendorId)
        : [...current, vendorId]
    );

  const updateDetail = <K extends keyof QuotationDetails>(
    field: K,
    value: QuotationDetails[K]
  ) => setDetails((current) => ({ ...current, [field]: value }));

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!purchaseRequestId) {
      return setError("Please select an approved Purchase Request.");
    }
    if (!selectedRequest || selectedRequest.status !== "APPROVED") {
      return setError("The selected Purchase Request is not approved.");
    }
    if (!selectedVendorIds.length) {
      return setError("Please select at least one vendor.");
    }

    const deadline = new Date(details.submissionDeadline);
    if (
      !details.submissionDeadline ||
      Number.isNaN(deadline.getTime()) ||
      deadline <= new Date()
    ) {
      return setError("Please select a valid future submission deadline.");
    }

    const selectedVendors = vendors.filter((v) =>
      selectedVendorIds.includes(v.id)
    );
    if (selectedVendors.length !== selectedVendorIds.length) {
      return setError("One or more selected vendors could not be found.");
    }

    try {
      const result = await createRFQ({
        purchaseRequestId,
        submissionDeadline: deadline.toISOString(),
        vendorIds: selectedVendors.map((vendor) => ({
          vendorId: vendor.id,
          vendorName: vendor.name,
          vendorEmail: vendor.email,
        })),
        currency: details.currency,
        ...optionalFields(details),
      }).unwrap();

      router.push(`/purchase/rfqs`);
    } catch (err) {
      console.error("RFQ creation failed:", err);
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Create RFQ</h1>
        <p className="mt-1 text-sm text-muted">
          Create a Request for Quotation from an approved Purchase Request.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {(requestsError || vendorsError) && (
        <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Unable to load{" "}
          {requestsError && vendorsError
            ? "approved Purchase Requests and vendors"
            : requestsError
              ? "approved Purchase Requests"
              : "vendors"}
          . Check the API routes and try again.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <RFQSection
          requests={approvedRequests}
          selectedId={purchaseRequestId}
          onSelect={(id) => {
            setPurchaseRequestId(id);
            setError("");
          }}
          isLoadingRequests={isLoadingRequests}
          requestsError={requestsError}
          selectedRequest={selectedRequest}
          isLoadingDetails={isLoadingRequestDetails}
          disabled={isCreating}
        />

        <VendorSelectionSection
          vendors={vendors}
          selectedIds={selectedVendorIds}
          onToggle={toggleVendor}
          isLoading={isLoadingVendors}
          isError={vendorsError}
          disabled={isCreating}
        />

        <QuotationDetailsSection
          values={details}
          onChange={updateDetail}
          disabled={isCreating}
        />

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={isCreating}
            onClick={() => router.push("/purchase/rfqs")}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={
              isCreating ||
              isLoadingRequests ||
              isLoadingVendors ||
              isLoadingRequestDetails ||
              !purchaseRequestId ||
              !selectedVendorIds.length
            }
          >
            {isCreating ? "Creating RFQ..." : "Create RFQ"}
          </Button>
        </div>
      </form>
    </div>
  );
}