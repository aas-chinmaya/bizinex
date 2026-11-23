// ============================================================
// DELIVERY CHALLAN TYPES — aligned with Prisma schema
// ============================================================

export type DeliveryChallanStatus =
  | "DRAFT"
  | "ISSUED"
  | "IN_TRANSIT"
  | "RECEIVED";

export type DeliveryChallanLocationType =
  | "BRANCH"
  | "WAREHOUSE"
  | "CUSTOMER"
  | "FAIR"
  | "EXHIBITION"
  | "JOB_WORK"
  | "REPAIR_CENTER"
  | "OTHER";

export type DeliveryChallanType =
  | "OUTWARD"
  | "TRANSFER"
  | "JOB_WORK"
  | "OTHER";

export type DeliveryReason =
  | "STOCK_TRANSFER"
  | "DELIVERY"
  | "JOB_WORK"
  | "REPAIR"
  | "DEMO"
  | "EXHIBITION"
  | "FAIR"
  | "OTHER";

export type TransportMode =
  | "ROAD"
  | "RAIL"
  | "AIR"
  | "SHIP"
  | "HAND_DELIVERY"
  | "OTHER";

export type TaxType = "INTRA_STATE" | "INTRA_UT" | "INTER_STATE";

// ------------------------------------------------------------
// Item
// ------------------------------------------------------------

export interface DeliveryChallanItem {
  id?: string;
  deliveryChallanId?: string;
  lineNumber?: number;

  productId: string;
  variantId?: string | null;

  itemCode: string;
  itemName: string;
  description?: string | null;

  hsnSacCode?: string | null;
  unitCode?: string | null;
  unitName: string;

  quantity: number;
  freeQuantity?: number;

  mrp?: number | null;
  sellingPrice?: number | null;
  unitPrice?: number | null;

  discountAmount?: number;
  taxableAmount?: number;

  gstRate?: number;
  cgstRate?: number;
  cgstAmount?: number;
  sgstRate?: number;
  sgstAmount?: number;
  igstRate?: number;
  igstAmount?: number;
  cessRate?: number;
  cessAmount?: number;

  lineTotal?: number;

  batchNumber?: string | null;
  serialNumber?: string | null;
  expiryDate?: string | null;

  isTaxInclusive?: boolean;
  remarks?: string | null;

  createdAt?: string;
  updatedAt?: string;
}

// ------------------------------------------------------------
// Header
// ------------------------------------------------------------

export interface DeliveryChallan {
  id: string;
  tenantId?: string;
  branchId?: string | null;

  challanNumber: string;
  challanDate: string;
  financialYear: string;

  status: DeliveryChallanStatus;

  challanType: DeliveryChallanType;
  deliveryReason: DeliveryReason;

  fromLocationType: DeliveryChallanLocationType;
  fromLocationName: string;

  toLocationType: DeliveryChallanLocationType;
  toLocationName: string;

  // Customer / party (when destination is customer)
  customerId?: string | null;
  consigneeName?: string | null;
  consigneeCompanyName?: string | null;
  consigneeGSTIN?: string | null;
  consigneePAN?: string | null;
  consigneePhone?: string | null;
  consigneeEmail?: string | null;

  // Seller / source party snapshot
  consignerLegalName?: string | null;
  consignerTradeName?: string | null;
  consignerGSTIN?: string | null;
  consignerPAN?: string | null;
  consignerPhone?: string | null;
  consignerEmail?: string | null;

  // Source address
  fromAddressLine1?: string | null;
  fromAddressLine2?: string | null;
  fromCity?: string | null;
  fromState?: string | null;
  fromStateCode?: string | null;
  fromPincode?: string | null;
  fromCountry?: string;

  // Destination address
  toAddressLine1?: string | null;
  toAddressLine2?: string | null;
  toCity?: string | null;
  toState?: string | null;
  toStateCode?: string | null;
  toPincode?: string | null;
  toCountry?: string;

  // Transport
  transporterName?: string | null;
  transporterGSTIN?: string | null;
  transporterId?: string | null;
  vehicleNumber?: string | null;
  transportMode?: TransportMode | null;
  lrNumber?: string | null;
  eWayBillNumber?: string | null;

  expectedDeliveryDate?: string | null;
  dispatchDate?: string | null;

  // Receiving / acknowledgement
  receivedByName?: string | null;
  receivedByPhone?: string | null;
  receivedByDesignation?: string | null;
  receivedAt?: string | null;
  receiptRemarks?: string | null;

  // Summary
  totalItems: number;
  totalQuantity: number;
  taxableAmount: number;
  discountAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  cessAmount: number;
  roundOffAmount: number;
  grandTotal: number;

  remarks?: string | null;
  termsAndConditions?: string | null;

  printCount?: number;

  createdBy?: string;
  updatedBy?: string | null;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;

  items: DeliveryChallanItem[];
}

// ------------------------------------------------------------
// Create / Update payloads
// ------------------------------------------------------------

export interface CreateDeliveryChallanItem {
  productId: string;
  /** Backend Zod expects string — use "" when empty, not null */
  variantId?: string;
  itemCode: string;
  itemName: string;
  description?: string;
  hsnSacCode?: string;
  unitCode?: string;
  unitName: string;
  quantity: number;
  freeQuantity?: number;
  mrp?: number | null;
  sellingPrice?: number | null;
  unitPrice?: number | null;
  discountAmount?: number;
  taxableAmount?: number;
  gstRate?: number;
  cgstRate?: number;
  cgstAmount?: number;
  sgstRate?: number;
  sgstAmount?: number;
  igstRate?: number;
  igstAmount?: number;
  cessRate?: number;
  cessAmount?: number;
  lineTotal?: number;
  batchNumber?: string;
  serialNumber?: string;
  expiryDate?: string;
  isTaxInclusive?: boolean;
  remarks?: string;
  lineNumber?: number;
}

export interface CreateDeliveryChallanPayload {
  /** Required by backend create schema (unique per tenant). Client generates if empty. */
  challanNumber: string;
  challanDate: string;
  financialYear: string;
  challanType: DeliveryChallanType;
  deliveryReason: DeliveryReason;

  fromLocationType: DeliveryChallanLocationType;
  fromLocationName: string;
  toLocationType: DeliveryChallanLocationType;
  toLocationName: string;

  customerId?: string | null;
  consigneeName?: string | null;
  consigneeCompanyName?: string | null;
  consigneeGSTIN?: string | null;
  consigneePAN?: string | null;
  consigneePhone?: string | null;
  consigneeEmail?: string | null;

  consignerLegalName?: string | null;
  consignerTradeName?: string | null;
  consignerGSTIN?: string | null;
  consignerPAN?: string | null;
  consignerPhone?: string | null;
  consignerEmail?: string | null;

  fromAddressLine1?: string | null;
  fromAddressLine2?: string | null;
  fromCity?: string | null;
  fromState?: string | null;
  fromStateCode?: string | null;
  fromPincode?: string | null;
  fromCountry?: string;

  toAddressLine1?: string | null;
  toAddressLine2?: string | null;
  toCity?: string | null;
  toState?: string | null;
  toStateCode?: string | null;
  toPincode?: string | null;
  toCountry?: string;

  transporterName?: string | null;
  transporterGSTIN?: string | null;
  transporterId?: string | null;
  vehicleNumber?: string | null;
  transportMode?: TransportMode | null;
  lrNumber?: string | null;
  eWayBillNumber?: string | null;
  expectedDeliveryDate?: string | null;

  remarks?: string | null;
  termsAndConditions?: string | null;

  items: CreateDeliveryChallanItem[];
}

export type UpdateDeliveryChallanPayload = Partial<CreateDeliveryChallanPayload>;

export interface DeliveryChallanStatusChangePayload {
  status: DeliveryChallanStatus;
  remarks?: string;
}

export interface DeliveryChallanReceivePayload {
  receivedByName: string;
  receivedByPhone?: string;
  receivedByDesignation?: string;
  receivedAt?: string;
  receiptRemarks?: string;
}

// ------------------------------------------------------------
// List / response shapes
// ------------------------------------------------------------

export interface DeliveryChallanListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: DeliveryChallanStatus | "";
  challanType?: DeliveryChallanType | "";
  deliveryReason?: DeliveryReason | "";
  fromDate?: string;
  toDate?: string;
  branchId?: string;
  customerId?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface DeliveryChallanListResponse {
  success: boolean;
  message?: string;
  data: DeliveryChallan[];
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface DeliveryChallanResponse {
  success: boolean;
  message?: string;
  data: DeliveryChallan;
}
