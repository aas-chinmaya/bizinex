// Prisma Decimal fields are serialized as STRINGS in JSON.
export type Decimal = string;

export type GRNStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

export type GRNAction = "SUBMIT" | "APPROVE" | "REJECT" | "CANCEL";
export type GRNItemType = "PRODUCT" | "SERVICE";

export interface GRNItem {
  id: string;
  grnId: string;
  purchaseOrderItemId: string | null;
  itemType: GRNItemType;
  itemCode: string | null;
  itemName: string;
  orderedQty: Decimal;
  previouslyReceivedQty: Decimal;
  receivedQty: Decimal;
  acceptedQty: Decimal;
  rejectedQty: Decimal;
  unitName: string | null;
  unitPrice: Decimal;
  discountPercent: Decimal;
  discountAmount: Decimal;
  hsnSacCode: string | null;
  taxRate: Decimal;
  taxAmount: Decimal;
  taxableAmount: Decimal;
  lineTotal: Decimal;
  batchNo: string | null;
  serialNo: string | null;
  expiryDate: string | null;
  remarks: string | null;
}

export interface GRN {
  id: string;
  grnNumber: string;
  grnDate: string;
  purchaseOrderId: string;
  vendorId: string;
  supplierInvoiceNo: string | null;
  supplierInvoiceDate: string | null;
  approvedAt: string | null;
  grnStatus: GRNStatus;
  remarks: string | null;
  totalQuantity: Decimal;
  subTotal: Decimal;
  discountAmount: Decimal;
  taxableAmount: Decimal;
  taxAmount: Decimal;
  grandTotal: Decimal;
  createdAt: string;
  vendor?: Record<string, any>;
  purchaseOrder?: Record<string, any>;
  items?: GRNItem[];
}

// ---------- payloads ----------
export interface GRNItemPayload {
  purchaseOrderItemId: string;
  receivedQty: number;
  acceptedQty: number;
  rejectedQty: number;
  batchNo?: string;
  serialNo?: string;
  expiryDate?: string;
  remarks?: string;
}

export interface GRNPayload {
  purchaseOrderId: string;
  grnDate?: string;
  supplierInvoiceNo?: string;
  supplierInvoiceDate?: string;
  remarks?: string;
  items: GRNItemPayload[];
}

export interface GRNStatusPayload {
  action: GRNAction;
  reason?: string;
}

// ---------- list ----------
export interface GRNFilters {
  page: number;
  limit: number;
  search: string;
  grnStatus: GRNStatus | "";
  vendorId: string;
  startDate: string;
  endDate: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface GRNListResponse {
  success: boolean;
  message: string;
  data: GRN[];
  pagination: Pagination;
}

// ---------- Purchase order (from existing PO module) ----------
export interface POForGRNItem {
  id: string;
  itemName: string;
  itemCode?: string | null;
  unitName?: string | null;
  orderedQty: Decimal;
  unitPrice: Decimal;
  discountPercent?: Decimal | null;
  taxRate?: Decimal | null;
}

export interface POForGRN {
  id: string;
  poNumber?: string;
  purchaseOrderNumber?: string;
  vendorId: string;
  vendor?: { name?: string; vendorName?: string; companyName?: string };
  items: POForGRNItem[];
}

// purchaseOrderItemId -> approved accepted qty
export type ReceivedQtyMap = Record<string, number>;

// ---------- UI rules (mirror backend) ----------
export const GRN_STATUS_LABEL: Record<GRNStatus, string> = {
  DRAFT: "Draft",
  PENDING_APPROVAL: "Pending Approval",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
};

export const GRN_ALLOWED_ACTIONS: Record<GRNStatus, GRNAction[]> = {
  DRAFT: ["SUBMIT", "CANCEL"],
  PENDING_APPROVAL: ["APPROVE", "REJECT"],
  REJECTED: ["CANCEL"],
  APPROVED: [],
  CANCELLED: [],
};

export const GRN_EDITABLE: GRNStatus[] = ["DRAFT", "REJECTED"];
