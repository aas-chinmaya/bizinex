import api from "@/services/api";

import type { CreateProductVariantPayload } from "../types";

export const productVariantApi = {
  getByProduct(productId: string) {
    return api.get(`/product-variants/products/${productId}/variants`);
  },

  create(productId: string, data: CreateProductVariantPayload) {
    return api.post(`/product-variants/products/${productId}/variants/bulk`, data);
  },

  update(productId: string, data: CreateProductVariantPayload) {
    return api.put(`/product-variants/products/${productId}/variants/bulk`, data);
  },

  delete(productId: string, variantId: string) {
    return api.delete(`/product-variants/products/${productId}/variants/${variantId}`);
  },
};