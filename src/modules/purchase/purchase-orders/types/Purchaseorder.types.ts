export type PurchaseOrderStatus =
  | "DRAFT" | "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "SENT"
  | "ACKNOWLEDGED" | "PARTIALLY_RECEIVED" | "FULLY_RECEIVED" | "CLOSED" | "CANCELLED";

export const PO_STATUSES: PurchaseOrderStatus[] = [
  "DRAFT", "PENDING_APPROVAL", "APPROVED", "REJECTED", "SENT",
  "ACKNOWLEDGED", "PARTIALLY_RECEIVED", "FULLY_RECEIVED", "CLOSED", "CANCELLED",
];

export type POItemType = "PRODUCT" | "SERVICE";

export interface PurchaseOrderItem {
  id?: string;
  itemType: POItemType;
  productId?: string | null;
  serviceId?: string | null;
  itemCode?: string | null;
  itemName: string;
  description?: string | null;
  orderedQty: number | string;
  receivedQty?: number | string;
  unitId?: string | null;
  unitName?: string | null;
  unitPrice: number | string;
  discountPercent?: number | string;
  discountAmount?: number | string;
  taxRate?: number | string;
  taxAmount?: number | string;
  taxId?: string | null;
  hsnSacCode?: string | null;
  taxableAmount?: number | string;
  lineTotal?: number | string;
  expectedDeliveryDate?: string | null;
  remarks?: string | null;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  poDate: string;
  vendorId: string;
  vendor?: { id: string; name?: string; vendorName?: string; companyName?: string };
  sourceType: "MANUAL" | "PURCHASE_REQUEST" | "RFQ";
  purchaseRequestId?: string | null;
  vendorQuotationNumber?: string | null;
  vendorQuotationDate?: string | null;
  expectedDeliveryDate?: string | null;
  deliveryAddress?: string | null;
  billingAddress?: string | null;
  paymentTerms?: string | null;
  deliveryTerms?: string | null;
  termsAndConditions?: string | null;
  currency: string;
  subtotal: string;
  discountAmount: string;
  taxableAmount: string;
  taxAmount: string;
  shippingCharges: string;
  otherCharges: string;
  roundOffAmount: string;
  grandTotal: string;
  status: PurchaseOrderStatus;
  rejectedReason?: string | null;
  submittedAt?: string | null;
  approvedAt?: string | null;
  cancelledAt?: string | null;
  cancelledReason?: string | null;
  items: PurchaseOrderItem[];
  createdAt: string;
  tenantId: string;
}

export interface CreatePurchaseOrderPayload {
  vendorId: string;
  sourceType?: "MANUAL" | "PURCHASE_REQUEST";
  purchaseRequestId?: string | null;
  poDate?: string;
  vendorQuotationNumber?: string | null;
  vendorQuotationDate?: string | null;
  expectedDeliveryDate?: string | null;
  deliveryAddress?: string | null;
  billingAddress?: string | null;
  paymentTerms?: string | null;
  deliveryTerms?: string | null;
  termsAndConditions?: string | null;
  notes?: string | null;
  currency?: string;
  shippingCharges?: number;
  otherCharges?: number;
  roundOffAmount?: number;
  items: PurchaseOrderItem[];
}

export interface PurchaseOrderListParams {
  status?: PurchaseOrderStatus | "";
  vendorId?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface PurchaseOrderListResponse {
  success: boolean;
  message: string;
  data: PurchaseOrder[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface PurchaseOrderResponse {
  success: boolean;
  message: string;
  data: PurchaseOrder;
}