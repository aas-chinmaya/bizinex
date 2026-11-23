"use client";

import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useBranchByUser } from "@/modules/business/hooks/useBranchByUser";
import type { RootState } from "@/store/store";



export interface BusinessInfo {
  id: string;
  name: string;
  legalName?: string | null;
  gstin?: string | null;
  pan?: string | null;
  phone?: string | null;
  email?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  state?: string | null;
  stateCode?: string | null;
  pincode?: string | null;
  country: string;
  branchId?: string | null;
  branchName?: string | null;
  logo?: string | null;
}

export interface BusinessUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role?: string;
}

export interface BusinessContext {
  user: BusinessUser | null;
  business: BusinessInfo | null;
}

export function useBusiness(): {
  data: BusinessContext | null;
  isLoading: boolean;
  isError: boolean;
} {
  const user = useSelector((state: RootState) => state.auth.user);
  const selectedTenantId = user?.selectedTenantId ?? user?.tenantId ?? "";
  const response = useBranchByUser(selectedTenantId);

  const data = useMemo<BusinessContext | null>(() => {
    if (!response.data) {
      return null;
    }

    const user = response.data.user;
    const branches = response.data.branches ?? [];

    const tenantBranches = selectedTenantId
      ? branches.filter(
          (item) =>
            String(item.tenantId ?? item.business?.tenantId ?? "") ===
            selectedTenantId
        )
      : branches;

    // Use the user's saved branch, then fall back to the primary branch.
    const branch =
      tenantBranches.find(
        (item) => item.id === response.selectedBranchId
      ) ??
      tenantBranches.find((item) => item.isPrimary) ??
      tenantBranches[0];

    // Business details are nested inside the selected branch.
    const business = branch?.business;
    const gstin = branch?.GSTIN ?? business?.gstin;
    const pan = branch?.PAN ?? business?.pan;

    return {
      user: user
        ? {
            id: String(user.id ?? ""),
            name: String(user.fullName ?? ""),
            email: String(user.email ?? ""),
            phone: user.contact ? String(user.contact) : null,
            role: user.roleId ? String(user.roleId) : undefined,
          }
        : null,

      business: business
        ? {
            id: String(business.id ?? ""),
            name: String(
              business.displayName ??
                business.tradeName ??
                business.legalName ??
                ""
            ),
            legalName: business.legalName ?? null,
            gstin: gstin ?? null,
            pan: pan ?? null,
            phone: branch?.phone ?? business.phone ?? null,
            email: branch?.email ?? business.email ?? null,

            addressLine1: branch?.addressLine1 ?? null,
            addressLine2: branch?.addressLine2 ?? null,
            city: branch?.city ?? null,
            state: branch?.state ?? null,
            stateCode: gstin
              ? String(gstin).slice(0, 2)
              : null,
            pincode: branch?.pincode ?? null,
            country: branch?.country ?? "India",

            branchId: branch?.id ? String(branch.id) : null,
            branchName: branch?.branchName ?? null,

            logo: business.logo ?? null,
          }
        : null,
    };
  }, [response.data, response.selectedBranchId, selectedTenantId]);

  return {
    data,
    isLoading: response.loading,
    isError: Boolean(response.error),
  };
}








