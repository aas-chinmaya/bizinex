"use client";

import { useCallback, useEffect, useState } from "react";
import { businessService } from "../services/business.service";

// User details
export interface BranchByUserUserRecord {
  id?: string;
  fullName?: string | null;
  email?: string | null;
  contact?: string | null;
  roleId?: string | null;
  tenantId?: string | null;
  branchId?: string | null;
  selectedBranchId?: string | null;
}

// Document details
export interface BranchByUserDocument {
  id?: string;
  tenantId?: string | null;
  branchId?: string | null;
  globalDocumentTypeId?: string | null;
  fileName?: string | null;
  fileUrl?: string | null;
  verified?: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
  isDeleted?: boolean;
  deletedAt?: string | null;
}

// Business category
export interface BranchByUserCategory {
  id?: string;
  categoryName?: string | null;
  icon?: string | null;
  description?: string | null;
  status?: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
  isDeleted?: boolean;
  deletedAt?: string | null;
}

// Industry
export interface BranchByUserIndustry {
  id?: string;
  industryName?: string | null;
  description?: string | null;
  icon?: string | null;
  status?: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
  isDeleted?: boolean;
  deletedAt?: string | null;
}

// Registration type
export interface BranchByUserRegistrationType {
  id?: string;
  registrationName?: string | null;
  icon?: string | null;
  description?: string | null;
  status?: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
  isDeleted?: boolean;
  deletedAt?: string | null;
}

// Currency
export interface BranchByUserCurrency {
  id?: string;
  currencyName?: string | null;
  currencyCode?: string | null;
  currencySymbol?: string | null;
  icon?: string | null;
  countryName?: string | null;
  status?: boolean;
  isDeleted?: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
  deletedAt?: string | null;
}

// Business nested inside each branch
export interface BranchByUserBusinessRecord {
  id?: string;
  tenantId?: string | null;
  businessType?: string | null;
  gstin?: string | null;
  pan?: string | null;
  legalName?: string | null;
  tradeName?: string | null;
  displayName?: string | null;
  email?: string | null;
  phone?: string | null;
  websiteLink?: string | null;
  businessCategoryId?: string | null;
  businessSubCategoryId?: string | null;
  industryId?: string | null;
  registrationTypeId?: string | null;
  licenseTypeId?: string | null;
  registrationNumber?: string | null;
  tan?: string | null;
  msme?: string | null;
  currencyId?: string | null;
  timezone?: string | null;
  financialYear?: string | null;
  description?: string | null;
  logo?: string | null;
  status?: string | null;
  createdBy?: string | null;
  primaryAdminId?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  deletedAt?: string | null;

  category?: BranchByUserCategory | null;
  industry?: BranchByUserIndustry | null;
  registrationType?: BranchByUserRegistrationType | null;
  currency?: BranchByUserCurrency | null;
  documents?: BranchByUserDocument[];
}

// Branch returned in the branches array
export interface BranchByUserBranchRecord {
  id?: string;
  tenantId?: string | null;
  branchCode?: string | null;
  branchName?: string | null;
  phone?: string | null;
  email?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  pincode?: string | null;
  country?: string | null;
  state?: string | null;
  city?: string | null;
  licenseTypeId?: string | null;
  licenseNumber?: string | null;

  // Backend field names are uppercase.
  GSTIN?: string | null;
  PAN?: string | null;

  openingDate?: string | null;
  note?: string | null;
  isPrimary?: boolean;
  isActive?: boolean;
  status?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  isDeleted?: boolean;
  deletedAt?: string | null;

  users?: BranchByUserUserRecord[];
  documents?: BranchByUserDocument[];
  business?: BranchByUserBusinessRecord | null;
}

// Actual data returned by the backend
export interface BranchByUserResponseData {
  user?: BranchByUserUserRecord | null;

  branches?: BranchByUserBranchRecord[];

  // Optional direct records for consumers that use this shape.
  business?: BranchByUserBusinessRecord | null;
  branch?: BranchByUserBranchRecord | null;
}

// Complete API response
interface BranchByUserApiResponse {
  success?: boolean;
  message?: string;
  data?: BranchByUserResponseData | null;
}

export interface BranchByUserDebug {
  method: "GET";
  endpoint: string;
  role: string | null;
  payload: null;
  response: BranchByUserResponseData | null;
  calledAt: string;
}

export interface UseBranchByUserReturn {
  data: BranchByUserResponseData | null;
  selectedBranchId: string;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  debug: BranchByUserDebug;
}

const endpoint = "/business/business-branches/getBranchByUser";
const branchChangedEvent = "biznex:selected-branch-changed";

const isSelectedBranch = (
  value: unknown,
  tenantId: string,
  branchId: string,
): value is BranchByUserBranchRecord => {
  if (!value || typeof value !== "object") return false;

  const branch = value as Record<string, unknown>;
  const business =
    branch.business && typeof branch.business === "object"
      ? (branch.business as Record<string, unknown>)
      : null;
  const branchTenantId = String(
    branch.tenantId ?? business?.tenantId ?? "",
  );

  return String(branch.id ?? "") === branchId && branchTenantId === tenantId;
};

export function useBranchByUser(
  selectedTenantId = ""
): UseBranchByUserReturn {
  const [data, setData] =
    useState<BranchByUserResponseData | null>(null);
  const [branchSelections, setBranchSelections] = useState<
    Record<string, string>
  >({});
  const [branchOverrides, setBranchOverrides] = useState<
    Record<string, BranchByUserBranchRecord>
  >({});
  const [lastSelectedTenantId, setLastSelectedTenantId] = useState("");

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  const [debug, setDebug] = useState<BranchByUserDebug>({
    method: "GET",
    endpoint,
    role: null,
    payload: null,
    response: null,
    calledAt: new Date().toISOString(),
  });

  const fetchBranchDetails = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      const response = await businessService.getBranchDetailsByUser();

      const result = response as
        | BranchByUserApiResponse
        | BranchByUserResponseData
        | null
        | undefined;

      let nextData: BranchByUserResponseData | null = null;

      if (result) {
        if ("data" in result) {
          // Wrapped response:
          // { success, message, data: { user, branches } }
          const responseData = result.data;

          if (
            responseData &&
            "branches" in responseData &&
            Array.isArray(responseData.branches)
          ) {
            nextData = responseData;
          }
        } else if (
          "branches" in result &&
          Array.isArray(result.branches)
        ) {
          // Unwrapped response:
          // { user, branches }
          nextData = result;
        }
      }

      setData(nextData);

      setDebug({
        method: "GET",
        endpoint,
        role: null,
        payload: null,
        response: nextData,
        calledAt: new Date().toISOString(),
      });

      console.debug("[useBranchByUser] request", {
        method: "GET",
        endpoint,
        response: nextData,
      });
    } catch (err: unknown) {
      const nextError =
        err instanceof Error
          ? err
          : new Error("Failed to fetch branch details");

      setError(nextError);
      setData(null);

      setDebug({
        method: "GET",
        endpoint,
        role: null,
        payload: null,
        response: null,
        calledAt: new Date().toISOString(),
      });

      console.error("[useBranchByUser] error", nextError);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // The fetch updates hook state asynchronously after the request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchBranchDetails();
  }, [fetchBranchDetails]);

  useEffect(() => {
    const handleBranchChange = (event: Event) => {
      const detail = (
        event as CustomEvent<{
          tenantId?: string;
          branchId?: string;
          branch?: unknown;
        }>
      ).detail;
      const tenantId = detail?.tenantId;
      const branchId = detail?.branchId;
      const branch = detail?.branch;

      if (
        typeof tenantId !== "string" ||
        typeof branchId !== "string" ||
        !tenantId
      ) {
        return;
      }

      setBranchSelections((current) => ({
        ...current,
        [tenantId]: branchId,
      }));
      setLastSelectedTenantId(tenantId);

      if (branchId && isSelectedBranch(branch, tenantId, branchId)) {
        setBranchOverrides((current) => ({
          ...current,
          [tenantId]: {
            ...branch,
            tenantId,
          },
        }));
      } else {
        setBranchOverrides((current) => {
          const next = { ...current };
          delete next[tenantId];
          return next;
        });
      }
    };

    window.addEventListener(branchChangedEvent, handleBranchChange);
    return () =>
      window.removeEventListener(branchChangedEvent, handleBranchChange);
  }, []);

  const branches = [...(data?.branches ?? [])];
  Object.entries(branchOverrides).forEach(([tenantId, branchOverride]) => {
    const existingIndex = branches.findIndex(
      (branch) => branch.id === branchOverride.id,
    );
    const existing = existingIndex >= 0 ? branches[existingIndex] : undefined;
    const override = {
      ...existing,
      ...branchOverride,
      business: branchOverride.business ?? existing?.business,
      tenantId,
    };

    if (existingIndex >= 0) {
      branches[existingIndex] = override;
    } else {
      branches.push(override);
    }
  });
  const activeTenantId = selectedTenantId || lastSelectedTenantId;
  const tenantBranches = branches.filter((branch) =>
    activeTenantId
      ? String(branch.tenantId ?? branch.business?.tenantId ?? "") ===
        activeTenantId
      : true
  );
  const savedBranchId = activeTenantId
    ? branchSelections[activeTenantId] ??
      data?.user?.selectedBranchId ??
      ""
    : data?.user?.selectedBranchId ?? "";
  const selectedBranchId =
    tenantBranches.find((branch) => branch.id === savedBranchId)?.id ??
    tenantBranches.find((branch) => branch.isPrimary)?.id ??
    tenantBranches[0]?.id ??
    "";

  return {
    data,
    selectedBranchId,
    loading,
    error,
    refetch: fetchBranchDetails,
    debug,
  };
}
