/**
 * Delivery challan source = business branch only.
 * Operational key = branchCode.
 * Data = businessDetailsByUser: { user, branches[] } (branch may nest business).
 */

import type { DeliveryChallanFormValues } from "../types/delivery-challan-form.types";
import { DEFAULT_COUNTRY } from "./country-list";

export type NestedBusiness = {
  id?: string;
  legalName?: string | null;
  tradeName?: string | null;
  displayName?: string | null;
  gstin?: string | null;
  pan?: string | null;
  email?: string | null;
  phone?: string | null;
  logo?: string | null;
};

export type BusinessBranch = {
  id: string;
  branchCode?: string | null;
  branchName?: string | null;
  phone?: string | null;
  email?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  pincode?: string | null;
  country?: string | null;
  state?: string | null;
  city?: string | null;
  GSTIN?: string | null;
  PAN?: string | null;
  isActive?: boolean;
  isDeleted?: boolean;
  status?: string | null;
  isPrimary?: boolean;
  business?: NestedBusiness | null;
};

export type BusinessDetailsByUser = {
  user?: {
    id?: string;
    fullName?: string | null;
    email?: string | null;
    contact?: string | null;
    branchId?: string | null;
    tenantId?: string | null;
  } | null;
  branches?: BusinessBranch[] | null;
  // legacy flat shapes (optional)
  legalName?: string | null;
  tradeName?: string | null;
  displayName?: string | null;
  gstin?: string | null;
  pan?: string | null;
  email?: string | null;
  phone?: string | null;
  creator?: { branchId?: string | null } | null;
};

const STATE_CODE_BY_NAME: Record<string, string> = {
  "andaman and nicobar islands": "35",
  "andhra pradesh": "37",
  "arunachal pradesh": "12",
  assam: "18",
  bihar: "10",
  chandigarh: "04",
  "dadra and nagar haveli and daman and diu": "26",
  "dadra and nagar haveli": "26",
  "daman and diu": "26",
  chhattisgarh: "22",
  delhi: "07",
  goa: "30",
  gujarat: "24",
  haryana: "06",
  "himachal pradesh": "02",
  "jammu and kashmir": "01",
  jharkhand: "20",
  karnataka: "29",
  kerala: "32",
  ladakh: "38",
  lakshadweep: "31",
  "madhya pradesh": "23",
  maharashtra: "27",
  manipur: "14",
  meghalaya: "17",
  mizoram: "15",
  nagaland: "13",
  odisha: "21",
  orissa: "21",
  puducherry: "34",
  punjab: "03",
  rajasthan: "08",
  sikkim: "11",
  "tamil nadu": "33",
  telangana: "36",
  tripura: "16",
  "uttar pradesh": "09",
  uttarakhand: "05",
  "west bengal": "19",
};

const STATE_FROM_CODE: Record<string, { name: string; code: string }> = {
  "in-od": { name: "Odisha", code: "21" },
  "in-dl": { name: "Delhi", code: "07" },
  "in-mh": { name: "Maharashtra", code: "27" },
  "in-ka": { name: "Karnataka", code: "29" },
  "in-tn": { name: "Tamil Nadu", code: "33" },
  "in-tg": { name: "Telangana", code: "36" },
  "in-ap": { name: "Andhra Pradesh", code: "37" },
  "in-gj": { name: "Gujarat", code: "24" },
  "in-rj": { name: "Rajasthan", code: "08" },
  "in-up": { name: "Uttar Pradesh", code: "09" },
  "in-wb": { name: "West Bengal", code: "19" },
  "in-pb": { name: "Punjab", code: "03" },
  "in-hr": { name: "Haryana", code: "06" },
  "in-mp": { name: "Madhya Pradesh", code: "23" },
  "in-kl": { name: "Kerala", code: "32" },
};

export function resolveStateNameAndCode(raw?: string | null): {
  name: string;
  code: string;
} {
  if (!raw) return { name: "", code: "" };
  const s = raw.trim();
  const lower = s.toLowerCase();
  if (STATE_FROM_CODE[lower]) return STATE_FROM_CODE[lower];
  if (/^\d{2}$/.test(s)) return { name: s, code: s };
  const byName = STATE_CODE_BY_NAME[lower];
  if (byName) return { name: s, code: byName };
  return { name: s, code: "" };
}

/** Normalize hook payload: data, or { user, branches }, or legacy */
export function normalizeBusinessDetailsByUser(
  raw: unknown,
): BusinessDetailsByUser | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  // API wrapper { success, data: { user, branches } }
  if (o.data && typeof o.data === "object") {
    return o.data as BusinessDetailsByUser;
  }
  if (o.user || o.branches) {
    return o as BusinessDetailsByUser;
  }
  return o as BusinessDetailsByUser;
}

export function activeBranches(
  details?: BusinessDetailsByUser | null,
): BusinessBranch[] {
  const list = details?.branches || [];
  return list.filter(
    (b) =>
      b &&
      b.branchCode &&
      String(b.branchCode).trim() &&
      !b.isDeleted &&
      b.isActive !== false &&
      String(b.status || "ACTIVE").toUpperCase() !== "INACTIVE",
  );
}

export function findBranchByCode(
  details: BusinessDetailsByUser | null | undefined,
  branchCode: string,
): BusinessBranch | null {
  if (!branchCode) return null;
  const code = branchCode.trim().toUpperCase();
  return (
    activeBranches(details).find(
      (b) => String(b.branchCode || "").trim().toUpperCase() === code,
    ) || null
  );
}

/**
 * Default source branchCode:
 * 1) user.branchId match
 * 2) isPrimary
 * 3) first active
 */
export function pickDefaultBranchCode(
  details?: BusinessDetailsByUser | null,
): string {
  const list = activeBranches(details);
  if (!list.length) return "";

  const userBranchId =
    details?.user?.branchId || details?.creator?.branchId || null;
  if (userBranchId) {
    const match = list.find((b) => b.id === userBranchId);
    if (match?.branchCode) return String(match.branchCode).trim();
  }

  const primary = list.find((b) => b.isPrimary === true);
  if (primary?.branchCode) return String(primary.branchCode).trim();

  return String(list[0].branchCode || "").trim();
}

export function isCurrentBranch(
  branch: BusinessBranch,
  details?: BusinessDetailsByUser | null,
): boolean {
  const uid = details?.user?.branchId || details?.creator?.branchId;
  return Boolean(uid && branch.id === uid);
}

export function isMainBranch(branch: BusinessBranch): boolean {
  return branch.isPrimary === true;
}

function normalizeCountry(raw?: string | null): string {
  if (!raw || raw.toLowerCase() === "in") return DEFAULT_COUNTRY;
  return raw;
}

function businessIdentity(
  branch: BusinessBranch,
  details?: BusinessDetailsByUser | null,
) {
  const biz = branch.business;
  return {
    legalName:
      biz?.legalName || details?.legalName || branch.branchName || "",
    tradeName:
      biz?.tradeName ||
      biz?.displayName ||
      details?.tradeName ||
      details?.displayName ||
      branch.branchName ||
      "",
    gstin: (branch.GSTIN || biz?.gstin || details?.gstin || "").trim(),
    pan: (branch.PAN || biz?.pan || details?.pan || "").trim(),
    phone: branch.phone || biz?.phone || details?.phone || "",
    email: branch.email || biz?.email || details?.email || null,
    logo: biz?.logo || null,
  };
}

export function mapBranchToSourceFields(
  branch: BusinessBranch,
  details?: BusinessDetailsByUser | null,
): Partial<DeliveryChallanFormValues> {
  const { name: stateName, code: stateCode } = resolveStateNameAndCode(
    branch.state,
  );
  const code = String(branch.branchCode || "").trim();
  const name = branch.branchName || code;
  const idn = businessIdentity(branch, details);

  return {
    fromLocationType: "BRANCH",
    fromLocationName: code ? `${name} (${code})` : name,
    consignerLegalName: idn.legalName,
    consignerTradeName: idn.tradeName,
    consignerGSTIN: idn.gstin,
    consignerPAN: idn.pan,
    consignerPhone: idn.phone,
    consignerEmail: idn.email,
    fromAddressLine1: branch.addressLine1 || "",
    fromAddressLine2: branch.addressLine2 || "",
    fromCity: branch.city || "",
    fromState: stateName,
    fromStateCode: stateCode,
    fromPincode: branch.pincode || "",
    fromCountry: normalizeCountry(branch.country),
  };
}

export function mapBranchToDestinationFields(
  branch: BusinessBranch,
): Partial<DeliveryChallanFormValues> {
  const { name: stateName, code: stateCode } = resolveStateNameAndCode(
    branch.state,
  );
  const code = String(branch.branchCode || "").trim();
  const name = branch.branchName || code;

  return {
    toLocationType: "BRANCH",
    toLocationName: code ? `${name} (${code})` : name,
    customerId: null,
    consigneeName: name,
    consigneeCompanyName: name,
    consigneeGSTIN: (branch.GSTIN || "").trim(),
    consigneePAN: (branch.PAN || "").trim(),
    consigneePhone: branch.phone || "",
    consigneeEmail: branch.email || null,
    toAddressLine1: branch.addressLine1 || "",
    toAddressLine2: branch.addressLine2 || "",
    toCity: branch.city || "",
    toState: stateName,
    toStateCode: stateCode,
    toPincode: branch.pincode || "",
    toCountry: normalizeCountry(branch.country),
  };
}

export function branchLabel(b: BusinessBranch): string {
  const code = String(b.branchCode || "").trim();
  const name = b.branchName || code || b.id;
  return code ? `${code} — ${name}` : name;
}

export function branchLogoUrl(
  branch?: BusinessBranch | null,
): string | null {
  const logo = branch?.business?.logo;
  if (!logo || typeof logo !== "string") return null;
  return logo.trim() || null;
}
