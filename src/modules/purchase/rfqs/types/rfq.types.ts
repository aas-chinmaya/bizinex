
export type RFQStatus =
  | "READY_TO_SEND"
  | "SENT"
  | "PARTIALLY_SENT"
  | "CANCELLED"
  | "CLOSED";

export type VendorInvitationStatus =
  | "PENDING"
  | "SENT"
  | "FAILED"
  | "CANCELLED";

export interface RFQVendorInput {
  vendorId: string;
  vendorName: string;
  vendorEmail?: string | null;
}

export interface CreateRFQPayload {
  purchaseRequestId: string;
  submissionDeadline: string;
  vendorIds: RFQVendorInput[];
  branchId?: string | null;
  currency?: string;
  deliveryAddress?: string;
  paymentTerms?: string;
  deliveryTerms?: string;
  termsAndConditions?: string;
  notes?: string;
}

export interface RFQItem {
  id: string;
  itemCode: string;
  itemName: string;
  requestedQty: string | number;
  requiredDate?: string | null;
  remarks?: string | null;
  productId?: string;
}

export interface RFQVendor {
  id: string;
  vendorId: string;
  vendorName: string;
  vendorEmail?: string | null;
  invitationStatus: VendorInvitationStatus;
  failureReason?: string | null;
  sentAt?: string | null;
}

export interface RFQ {
  id: string;
  tenantId: string;
  rfqNumber: string;
  rfqDate: string;
  submissionDeadline: string;
  rfqStatus: RFQStatus;
  currency: string;
  deliveryAddress?: string | null;
  paymentTerms?: string | null;
  deliveryTerms?: string | null;
  termsAndConditions?: string | null;
  notes?: string | null;
  purchaseRequestId: string;
  purchaseRequest?: {
    id: string;
    prNo?: string;
    status?: string;
  };
  items: RFQItem[];
  vendors: RFQVendor[];
  createdAt?: string;
  updatedAt?: string;
}

export interface RFQResponse {
  success: boolean;
  message?: string;
  data: RFQ;
}

export interface RFQListResponse {
  success: boolean;
  message?: string;
  data: RFQ[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface RFQListParams {
  page?: number;
  limit?: number;
  status?: RFQStatus;
  purchaseRequestId?: string;
}

export interface MarkInvitationFailedPayload {
  rfqId: string;
  invitationId: string;
  failureReason: string;
}

export interface MarkInvitationSentPayload {
  rfqId: string;
  invitationId: string;
}