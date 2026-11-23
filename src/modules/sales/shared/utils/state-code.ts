export const STATE_CODE_MAP: Record<string, string> = {
  "andhra pradesh": "37",
  "arunachal pradesh": "12",
  assam: "18",
  bihar: "10",
  chhattisgarh: "22",
  goa: "30",
  gujarat: "24",
  haryana: "06",
  "himachal pradesh": "02",
  jharkhand: "20",
  karnataka: "29",
  kerala: "32",
  "madhya pradesh": "23",
  maharashtra: "27",
  manipur: "14",
  meghalaya: "17",
  mizoram: "15",
  nagaland: "13",
  odisha: "21",
  orissa: "21",
  punjab: "03",
  rajasthan: "08",
  sikkim: "11",
  "tamil nadu": "33",
  telangana: "36",
  tripura: "16",
  "uttar pradesh": "09",
  uttarakhand: "05",
  "west bengal": "19",
  "andaman and nicobar islands": "35",
  chandigarh: "04",
  "dadra and nagar haveli and daman and diu": "26",
  "dadra and nagar haveli": "26",
  "daman and diu": "26",
  delhi: "07",
  "jammu and kashmir": "01",
  ladakh: "38",
  lakshadweep: "31",
  puducherry: "34",
  pondicherry: "34",
};

/** Common ISO / short alpha → GST numeric (for robust matching) */
const ALPHA_TO_GST: Record<string, string> = {
  AP: "37",
  AR: "12",
  AS: "18",
  BR: "10",
  CG: "22",
  GA: "30",
  GJ: "24",
  HR: "06",
  HP: "02",
  JH: "20",
  KA: "29",
  KL: "32",
  MP: "23",
  MH: "27",
  MN: "14",
  ML: "17",
  MZ: "15",
  NL: "13",
  OD: "21",
  OR: "21",
  PB: "03",
  RJ: "08",
  SK: "11",
  TN: "33",
  TS: "36",
  TG: "36",
  TR: "16",
  UP: "09",
  UK: "05",
  UA: "05",
  WB: "19",
  AN: "35",
  CH: "04",
  DN: "26",
  DD: "26",
  DL: "07",
  JK: "01",
  LA: "38",
  LD: "31",
  PY: "34",
};

/**
 * GST codes where intra-territory supply uses CGST + UTGST
 * (not SGST). Delhi, Puducherry, J&K use SGST — excluded.
 */
export const UTGST_STATE_CODES = new Set([
  "04", // Chandigarh
  "35", // Andaman and Nicobar Islands
  "31", // Lakshadweep
  "26", // Dadra and Nagar Haveli and Daman and Diu
  "38", // Ladakh
]);

export function normalizeStateKey(state: string): string {
  return state.trim().toLowerCase();
}

/**
 * Normalize any state identifier to a 2-digit GST state code.
 * Accepts: "04", "4", "CH", "Chandigarh", "chandigarh"
 */
export function normalizeGstStateCode(
  raw?: string | null,
): string {
  if (raw == null) return "";
  const s = String(raw).trim();
  if (!s) return "";

  // Already 2-digit GST code
  if (/^\d{2}$/.test(s)) return s;

  // Single digit → pad
  if (/^\d{1}$/.test(s)) return s.padStart(2, "0");

  // Alpha short code (CH, AN, …)
  const upper = s.toUpperCase();
  if (ALPHA_TO_GST[upper]) return ALPHA_TO_GST[upper];

  // Full state / UT name
  const byName = STATE_CODE_MAP[normalizeStateKey(s)];
  if (byName) return byName;

  return "";
}

export function getStateCode(state: string | null | undefined): string {
  return normalizeGstStateCode(state);
}

export function getStateOptions(): Array<{
  value: string;
  label: string;
  code: string;
}> {
  // Unique by GST code (prefer longer official name)
  const seen = new Set<string>();
  const out: Array<{ value: string; label: string; code: string }> = [];
  for (const state of Object.keys(STATE_CODE_MAP)) {
    const code = STATE_CODE_MAP[state];
    if (seen.has(code)) continue;
    // skip short aliases for options list
    if (
      state === "orissa" ||
      state === "pondicherry" ||
      state === "dadra and nagar haveli" ||
      state === "daman and diu"
    ) {
      continue;
    }
    seen.add(code);
    out.push({
      value: state,
      code,
      label: state
        .split(" ")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" "),
    });
  }
  return out.sort((a, b) => a.label.localeCompare(b.label));
}

/** True when the location is a UTGST territory (CGST + UTGST). */
export function isUtgstTerritory(stateCodeOrName?: string | null): boolean {
  const code = normalizeGstStateCode(stateCodeOrName);
  return code !== "" && UTGST_STATE_CODES.has(code);
}
