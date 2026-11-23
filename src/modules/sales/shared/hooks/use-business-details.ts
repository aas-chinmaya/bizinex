
"use client";

import { useMemo } from "react";
import { useBusinessesByUser } from "@/modules/business/hooks/useBusinessesByUser";
import { useBranchByUser } from "@/modules/business/hooks/useBranchByUser";

type Details = Record<string, unknown>;

export function useBusinessDetails() {
  const {
    businesses,
    loading: businessesLoading,
    error: businessesError,
    refetch,
  } = useBusinessesByUser();

  const userResponse = useBranchByUser();

  // First API: Business details as key-value pairs
  const businessDetails = useMemo<Details>(() => {
    const business = businesses?.[0];

    if (!business || typeof business !== "object") {
      return {};
    }

    return { ...business };
  }, [businesses]);

  // Second API: User and branch details as key-value pairs
  const businessDetailsByUser = useMemo<Details>(() => {
    const response = userResponse.data;

    if (!response || typeof response !== "object") {
      return {};
    }

    return { ...response };
  }, [userResponse.data]);

  return {
    businessDetails,
    businessDetailsByUser,
    loading: businessesLoading || userResponse.loading,
    error: businessesError || userResponse.error,
    refetch,
  };
}
