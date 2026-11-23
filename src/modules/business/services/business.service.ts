import { businessApi } from "../api/business.api";
import axios from "axios";
import { BusinessAddressData } from "../setup/validation";

export const businessService = {
  async getBusinesses(role?: string | null) {
    const response = await businessApi.getBusinesses(role);
    return response.data?.data ?? [];
  },

  async switchChosenAccount(tenantId: string) {
    try {
      const response = await businessApi.switchChosenAccount(tenantId);
      const result = response.data?.data;

      if (!result?.selectedTenantId) {
        throw new Error(
          response.data?.message || "The selected business was not confirmed."
        );
      }

      return result;
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        throw new Error(
          error.response?.data?.message ||
            "Unable to switch businesses. Please try again."
        );
      }

      throw error;
    }
  },

  async switchChosenBranch(branchId: string) {
    try {
      const response = await businessApi.switchChosenBranch(branchId);
      const result = response.data?.data;

      if (result?.selectedBranchId !== branchId) {
        throw new Error(
          response.data?.message || "The selected branch was not confirmed."
        );
      }

      return result;
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        throw new Error(
          error.response?.data?.message ||
            "Unable to switch branches. Please try again."
        );
      }

      throw error;
    }
  },

  async getBusinessById(id: string) {
    const response = await businessApi.getBusinessById(id);
    return response.data?.data ?? null;
  },

  async updateBusiness(id: string, payload: Record<string, unknown> & { logo?: File | null }) {
    const response = await businessApi.updateBusiness(id, payload);
    return response.data?.data ?? null;
  },

  async createAddress(tenantId: string | number, payload: BusinessAddressData) {
    const response = await businessApi.createAddress(tenantId, payload);
    return response.data?.data ?? null;
  },

  async updateAddress(addressId: string, payload: BusinessAddressData) {
    const response = await businessApi.updateAddress(addressId, payload);
    return response.data?.data ?? null;
  },

  async deleteBusiness(id: string) {
    const response = await businessApi.deleteBusiness(id);
    return response.data?.data ?? null;
  },

  async createBranch(tenantId: string | number, payload: Record<string, unknown>) {
    const response = await businessApi.createBranch(tenantId, payload as any);
    return response.data?.data ?? null;
  },

  async getBranchById(branchId: string) {
    const response = await businessApi.getBranchById(branchId);
    return response.data?.data ?? null;
  },

  async getBranchDetailsByUser() {
    const response = await businessApi.getBranchDetailsByUser();
    return response.data?.data ?? null;
  },

  async updateBranch(branchId: string, payload: Record<string, unknown>) {
    const response = await businessApi.updateBranch(branchId, payload as any);
    return response.data?.data ?? null;
  },

  async deleteBranch(branchId: string) {
    const response = await businessApi.deleteBranch(branchId);
    return response.data?.data ?? null;
  },
};
