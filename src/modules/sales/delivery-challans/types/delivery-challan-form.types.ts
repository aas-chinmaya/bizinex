import type {
  DeliveryChallan,
  DeliveryChallanLocationType,
  DeliveryChallanStatus,
  DeliveryChallanType,
  DeliveryReason,
  TaxType,
  TransportMode,
} from "./delivery-challan.types";

export type DeliveryChallanFormMode = "create" | "edit";

export interface DeliveryChallanFormProps {
  mode: DeliveryChallanFormMode;
  deliveryChallan?: DeliveryChallan | null;
  onSuccess?: (challan?: DeliveryChallan | null) => void;
  onCancel?: () => void;
}

export interface DeliveryChallanItemFormValues {
  id?: string;
  productId?: string;
  variantId?: string | null;
  itemCode?: string;
  itemName?: string;
  description?: string | null;
  hsnSacCode?: string | null;
  unitCode?: string | null;
  unitName?: string;
  unit?: string;

  quantity: number;
  freeQuantity?: number;

  mrp?: number | null;
  sellingPrice?: number | null;
  unitPrice?: number;
  rate?: number;
  price?: number;

  discountType?: "PERCENTAGE" | "FIXED";
  discountValue?: number;
  discountAmount?: number;

  gstRate?: number;
  taxRate?: number;
  taxableAmount?: number;
  cgstRate?: number;
  cgstAmount?: number;
  sgstRate?: number;
  sgstAmount?: number;
  igstRate?: number;
  igstAmount?: number;
  utgstRate?: number;
  utgstAmount?: number;
  cessRate?: number;
  cessAmount?: number;
  lineTotal?: number;
  stockAvailable?: number | null;

  batchNumber?: string | null;
  serialNumber?: string | null;
  expiryDate?: string | null;

  isTaxInclusive?: boolean;
  remarks?: string | null;
}

export interface DeliveryChallanFormValues {
  // Header
  challanNumber?: string;
  challanDate: string;
  financialYear?: string | null;
  status?: DeliveryChallanStatus;

  challanType: DeliveryChallanType;
  deliveryReason: DeliveryReason;

  fromLocationType: DeliveryChallanLocationType;
  fromLocationName: string;
  toLocationType: DeliveryChallanLocationType;
  toLocationName: string;

  // Customer / consignee
  customerId?: string | null;
  consigneeName?: string;
  consigneeCompanyName?: string;
  consigneeGSTIN?: string;
  consigneePAN?: string;
  consigneePhone?: string;
  consigneeEmail?: string | null;

  // Consigner (source party snapshot)
  consignerLegalName?: string;
  consignerTradeName?: string;
  consignerGSTIN?: string;
  consignerPAN?: string;
  consignerPhone?: string;
  consignerEmail?: string | null;

  // From address
  fromAddressLine1?: string;
  fromAddressLine2?: string;
  fromCity?: string;
  fromState?: string;
  fromStateCode?: string;
  fromPincode?: string;
  fromCountry?: string;

  // To address
  toAddressLine1?: string;
  toAddressLine2?: string;
  toCity?: string;
  toState?: string;
  toStateCode?: string;
  toPincode?: string;
  toCountry?: string;

  // Transport
  transporterName?: string;
  transporterGSTIN?: string;
  transporterId?: string;
  vehicleNumber?: string;
  transportMode?: TransportMode | "";
  lrNumber?: string;
  eWayBillNumber?: string;
  expectedDeliveryDate?: string | null;

  // Tax helpers (client-side)
  taxType?: TaxType;

  // Summary (computed)
  totalItems?: number;
  totalQuantity?: number;
  taxableAmount?: number;
  discountAmount?: number;
  cgstAmount?: number;
  sgstAmount?: number;
  igstAmount?: number;
  cessAmount?: number;
  roundOffAmount?: number;
  grandTotal?: number;

  remarks?: string | null;
  termsAndConditions?: string | null;

  items: DeliveryChallanItemFormValues[];
}
