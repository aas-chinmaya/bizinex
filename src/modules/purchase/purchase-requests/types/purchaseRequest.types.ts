
export type PurchaseRequestStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

export type PurchaseRequestPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "URGENT";

// Product information returned with a purchase request item.
export interface PurchaseRequestItem {
  id: string;
  purchaseRequestId: string;
  productId: string;
  requiredQty: string;
  requiredDate: string | null;
  remarks: string | null;

  product?: {
    id: string;
    itemCode: string;
    itemName: string;
  };
}

export interface PurchaseRequestItemInput {
  productId: string;
  requiredQty: number;
  requiredDate?: string;
  remarks?: string;
}

// Purchase request returned by the API.
export interface PurchaseRequest {
  id: string;
  prNo: string;
  priority: PurchaseRequestPriority;
  status: PurchaseRequestStatus;
  remarks: string | null;
  requestedBy: string;
  items: PurchaseRequestItem[];
  createdAt?: string;
  updatedAt?: string;
}

// Payload for creating a purchase request.
export interface CreatePurchaseRequestPayload {
  priority?: PurchaseRequestPriority;
  remarks?: string;
  items: PurchaseRequestItemInput[];
}

// Payload for updating a purchase request.
export type UpdatePurchaseRequestPayload =
  Partial<CreatePurchaseRequestPayload>;

// Payload for changing purchase request status.
export interface UpdateStatusPayload {
  status: PurchaseRequestStatus;
  remarks?: string;
}

// Response for listing purchase requests.
export interface PurchaseRequestListResponse {
  success: boolean;
  message?: string;
  data: PurchaseRequest[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Response for a single purchase request.
export interface PurchaseRequestResponse {
  success: boolean;
  message?: string;
  data: PurchaseRequest;
}

// Query parameters for listing purchase requests.
export interface PurchaseRequestListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: PurchaseRequestStatus;
  priority?: PurchaseRequestPriority;
}

// Product information used in the Purchase Request dropdown.
export interface ProductDropdownItem {
  itemCode: string;
  itemName: string;
}

export interface ProductListResponse {
   success: boolean;
  message?: string;
  data: {
    data: ProductDropdownItem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}}

export interface ProductListParams {
  page?: number;
  limit?: number;
  search?: string;
}
