import { z } from "zod";

export const deliveryChallanStatusSchema = z.enum([
  "DRAFT",
  "ISSUED",
  "IN_TRANSIT",
  "RECEIVED",
]);

export const deliveryChallanLocationTypeSchema = z.enum([
  "BRANCH",
  "WAREHOUSE",
  "CUSTOMER",
  "FAIR",
  "EXHIBITION",
  "JOB_WORK",
  "REPAIR_CENTER",
  "OTHER",
]);

export const deliveryChallanTypeSchema = z.enum([
  "OUTWARD",
  "TRANSFER",
  "JOB_WORK",
  "OTHER",
]);

export const deliveryReasonSchema = z.enum([
  "STOCK_TRANSFER",
  "DELIVERY",
  "JOB_WORK",
  "REPAIR",
  "DEMO",
  "EXHIBITION",
  "FAIR",
  "OTHER",
]);

export const transportModeSchema = z.enum([
  "ROAD",
  "RAIL",
  "AIR",
  "SHIP",
  "HAND_DELIVERY",
  "OTHER",
]);

export const LIMITS = {
  NAME: 200,
  COMPANY: 200,
  DESCRIPTION: 1000,
  ADDRESS: 300,
  CITY: 100,
  STATE: 100,
  PINCODE: 6,
  PHONE: 20,
  GSTIN: 15,
  PAN: 10,
  HSN: 12,
  UNIT_CODE: 100,
  UNIT: 30,
  LOCATION: 200,
  VEHICLE: 30,
  LR: 50,
  EWAY: 30,
  BATCH: 50,
  SERIAL: 50,
  NOTES: 2000,
  TERMS: 3000,
  MAX_PRICE: 10_00_00_000,
  MAX_QTY: 1_00_000,
  MAX_TAX: 40,
  MAX_TOTAL: 100_00_00_000,
} as const;

const SAFE_TEXT_RE =
  /<script|javascript\s*:|vbscript\s*:|on\w+\s*=|data\s*:\s*text\/html|<\s*iframe|<\s*object|<\s*embed|<\s*link\b/i;

function stripControl(s: string) {
  return s
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/https?:\/\/[^\s]+/gi, "")
    .replace(/www\.[^\s]+/gi, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function noHarmful(val: string, ctx: z.RefinementCtx) {
  if (SAFE_TEXT_RE.test(val)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Invalid content" });
  }
}

const optionalEmail = z
  .union([z.string().email("Invalid email"), z.literal(""), z.null()])
  .optional()
  .transform((v) => (v === "" || v === undefined ? null : v));

const optionalPhone = z
  .union([
    z.string().max(LIMITS.PHONE, "Phone number is too long"),
    z.literal(""),
    z.null(),
  ])
  .optional()
  .transform((v) => {
    if (v === "" || v === undefined || v === null) return null;
    return stripControl(String(v)).slice(0, LIMITS.PHONE);
  });

const optionalSafeText = (max: number) =>
  z
    .union([
      z.string().max(max, `Must be ${max} characters or fewer`),
      z.literal(""),
      z.null(),
    ])
    .optional()
    .transform((v) => {
      if (v === "" || v === undefined || v === null) return null;
      return stripControl(String(v)).slice(0, max);
    })
    .superRefine((v, ctx) => {
      if (typeof v === "string") noHarmful(v, ctx);
    });

const safeText = (max: number, requiredMsg?: string) =>
  z
    .string( "Required" )
    .min(1, requiredMsg || "Required")
    .max(max, `Must be ${max} characters or fewer`)
    .transform((v) => stripControl(v).slice(0, max))
    .superRefine((v, ctx) => noHarmful(v, ctx));

const optionalPincode = z
  .union([
    z.string().regex(/^[0-9]{6}$/, "Pincode must be 6 digits"),
    z.literal(""),
    z.null(),
  ])
  .optional()
  .transform((v) => (v === "" || v === undefined ? null : v));

const optionalGstin = z
  .union([
    z
      .string()
      .length(15, "GSTIN must be 15 characters")
      .regex(
        /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/i,
        "Invalid GSTIN",
      ),
    z.literal(""),
    z.null(),
  ])
  .optional()
  .transform((v) => (v === "" || v === undefined ? null : String(v).toUpperCase()));

const optionalPan = z
  .union([
    z
      .string()
      .length(10, "PAN must be 10 characters")
      .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i, "Invalid PAN"),
    z.literal(""),
    z.null(),
  ])
  .optional()
  .transform((v) => (v === "" || v === undefined ? null : String(v).toUpperCase()));

// ------------------------------------------------------------
// Item schema
// ------------------------------------------------------------

export const deliveryChallanItemSchema = z.object({
  productId: z
    .union([z.string(), z.literal(""), z.null()])
    .optional()
    .transform((v) => (v == null ? "" : String(v))),
  variantId: z.string().optional().nullable(),
  itemCode: z
    .string()
    .max(50, "Item code must be 50 characters or fewer")
    .optional()
    .default(""),
  itemName: safeText(LIMITS.NAME, "Item name is required"),

  description: optionalSafeText(LIMITS.DESCRIPTION),
  hsnSacCode: z
    .string()
    .max(LIMITS.HSN, `HSN/SAC code must be ${LIMITS.HSN} characters or fewer`)
    .optional()
    .nullable(),
  unitCode: z
    .string()
    .max(
      LIMITS.UNIT_CODE,
      `Unit identifier must be ${LIMITS.UNIT_CODE} characters or fewer`,
    )
    .optional()
    .nullable(),
  unitName: z
    .string()
    .max(LIMITS.UNIT, `Unit name must be ${LIMITS.UNIT} characters or fewer`)
    .optional()
    .default("NOS"),
  unit: z
    .string()
    .max(LIMITS.UNIT, `Unit must be ${LIMITS.UNIT} characters or fewer`)
    .optional(),

  quantity: z.coerce
    .number()
    .positive("Quantity must be > 0")
    .max(LIMITS.MAX_QTY, "Quantity too large"),
  freeQuantity: z.coerce.number().nonnegative().optional().default(0),

  mrp: z.coerce.number().nonnegative().max(LIMITS.MAX_PRICE).optional().nullable(),
  sellingPrice: z.coerce
    .number()
    .nonnegative()
    .max(LIMITS.MAX_PRICE)
    .optional()
    .nullable(),
  unitPrice: z.coerce
    .number()
    .nonnegative("Price cannot be negative")
    .max(LIMITS.MAX_PRICE)
    .optional()
    .default(0),
  rate: z.coerce.number().nonnegative().optional(),
  price: z.coerce.number().nonnegative().optional(),

  discountType: z.enum(["PERCENTAGE", "FIXED"]).optional().default("PERCENTAGE"),
  discountValue: z.coerce.number().nonnegative().optional().default(0),
  discountAmount: z.coerce.number().nonnegative().optional().default(0),

  gstRate: z.coerce.number().min(0).max(LIMITS.MAX_TAX).optional().default(0),
  taxRate: z.coerce.number().min(0).max(LIMITS.MAX_TAX).optional(),
  taxableAmount: z.coerce.number().nonnegative().optional(),
  cgstRate: z.coerce.number().min(0).max(LIMITS.MAX_TAX).optional(),
  cgstAmount: z.coerce.number().nonnegative().optional(),
  sgstRate: z.coerce.number().min(0).max(LIMITS.MAX_TAX).optional(),
  sgstAmount: z.coerce.number().nonnegative().optional(),
  igstRate: z.coerce.number().min(0).max(LIMITS.MAX_TAX).optional(),
  igstAmount: z.coerce.number().nonnegative().optional(),
  utgstRate: z.coerce.number().min(0).max(LIMITS.MAX_TAX).optional(),
  utgstAmount: z.coerce.number().nonnegative().optional(),
  cessRate: z.coerce.number().min(0).max(LIMITS.MAX_TAX).optional().default(0),
  cessAmount: z.coerce.number().nonnegative().optional().default(0),
  lineTotal: z.coerce.number().nonnegative().optional(),
  stockAvailable: z.coerce.number().optional().nullable(),

  batchNumber: optionalSafeText(LIMITS.BATCH),
  serialNumber: optionalSafeText(LIMITS.SERIAL),
  expiryDate: z.string().optional().nullable(),

  isTaxInclusive: z.boolean().optional().default(false),
  remarks: optionalSafeText(500),
});

// ------------------------------------------------------------
// Form schema (create / edit)
// ------------------------------------------------------------

export const deliveryChallanFormSchema = z
  .object({
    challanNumber: z.string().optional(),
    challanDate: z.string().min(1, "Challan date is required"),
    financialYear: z.string().optional().nullable(),
    status: deliveryChallanStatusSchema.optional(),

    challanType: deliveryChallanTypeSchema,
    deliveryReason: deliveryReasonSchema,

    fromLocationType: deliveryChallanLocationTypeSchema,
    fromLocationName: safeText(LIMITS.LOCATION, "From location is required"),
    toLocationType: deliveryChallanLocationTypeSchema,
    toLocationName: safeText(LIMITS.LOCATION, "To location is required"),

    customerId: z.string().optional().nullable(),
    consigneeName: optionalSafeText(LIMITS.NAME),
    consigneeCompanyName: optionalSafeText(LIMITS.COMPANY),
    consigneeGSTIN: optionalGstin,
    consigneePAN: optionalPan,
    consigneePhone: optionalPhone,
    consigneeEmail: optionalEmail,

    consignerLegalName: optionalSafeText(LIMITS.NAME),
    consignerTradeName: optionalSafeText(LIMITS.COMPANY),
    consignerGSTIN: optionalGstin,
    consignerPAN: optionalPan,
    consignerPhone: optionalPhone,
    consignerEmail: optionalEmail,

    fromAddressLine1: optionalSafeText(LIMITS.ADDRESS),
    fromAddressLine2: optionalSafeText(LIMITS.ADDRESS),
    fromCity: optionalSafeText(LIMITS.CITY),
    fromState: optionalSafeText(LIMITS.STATE),
    fromStateCode: z
      .string()
      .max(5, "State code must be 5 characters or fewer")
      .optional()
      .nullable(),
    fromPincode: optionalPincode,
    fromCountry: z
      .string()
      .max(50, "Country must be 50 characters or fewer")
      .optional()
      .default("India"),

    toAddressLine1: optionalSafeText(LIMITS.ADDRESS),
    toAddressLine2: optionalSafeText(LIMITS.ADDRESS),
    toCity: optionalSafeText(LIMITS.CITY),
    toState: optionalSafeText(LIMITS.STATE),
    toStateCode: z
      .string()
      .max(5, "State code must be 5 characters or fewer")
      .optional()
      .nullable(),
    toPincode: optionalPincode,
    toCountry: z
      .string()
      .max(50, "Country must be 50 characters or fewer")
      .optional()
      .default("India"),

    transporterName: optionalSafeText(LIMITS.NAME),
    transporterGSTIN: optionalGstin,
    transporterId: optionalSafeText(50),
    vehicleNumber: optionalSafeText(LIMITS.VEHICLE),
    transportMode: z
      .union([transportModeSchema, z.literal("")])
      .optional()
      .nullable(),
    lrNumber: optionalSafeText(LIMITS.LR),
    eWayBillNumber: optionalSafeText(LIMITS.EWAY),
    expectedDeliveryDate: z.string().optional().nullable(),

    taxType: z
      .enum(["INTRA_STATE", "INTRA_UT", "INTER_STATE"])
      .optional()
      .nullable(),


    totalItems: z.coerce.number().optional(),
    totalQuantity: z.coerce.number().optional(),
    taxableAmount: z.coerce.number().optional(),
    discountAmount: z.coerce.number().optional(),
    cgstAmount: z.coerce.number().optional(),
    sgstAmount: z.coerce.number().optional(),
    igstAmount: z.coerce.number().optional(),
    cessAmount: z.coerce.number().optional(),
    roundOffAmount: z.coerce.number().optional(),
    grandTotal: z.coerce.number().optional(),

    remarks: optionalSafeText(LIMITS.NOTES),
    termsAndConditions: optionalSafeText(LIMITS.TERMS),

    items: z
      .array(deliveryChallanItemSchema)
      .min(1, "Add at least one item"),
  })
  .superRefine((data, ctx) => {
    // When destination is CUSTOMER, require consignee / customer info
    if (data.toLocationType === "CUSTOMER") {
      if (!data.customerId && !(data.consigneeName || "").trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Consignee name or customer is required for customer delivery",
          path: ["consigneeName"],
        });
      }
    }
  });

export const deliveryChallanCreateSchema = deliveryChallanFormSchema;
export const deliveryChallanUpdateSchema = deliveryChallanFormSchema;

export type DeliveryChallanFormSchema = z.infer<typeof deliveryChallanFormSchema>;
