/**
 * Country list for delivery challan addresses.
 * Backend stores fromCountry / toCountry as plain strings (default "India").
 */

export type CountryOption = {
  code: string;
  name: string;
};

/** ISO-ish common list; name is what we store in fromCountry / toCountry */
export const COUNTRY_LIST: CountryOption[] = [
  { code: "IN", name: "India" },
  { code: "AF", name: "Afghanistan" },
  { code: "AU", name: "Australia" },
  { code: "BD", name: "Bangladesh" },
  { code: "BT", name: "Bhutan" },
  { code: "BR", name: "Brazil" },
  { code: "CA", name: "Canada" },
  { code: "CN", name: "China" },
  { code: "FR", name: "France" },
  { code: "DE", name: "Germany" },
  { code: "HK", name: "Hong Kong" },
  { code: "ID", name: "Indonesia" },
  { code: "IT", name: "Italy" },
  { code: "JP", name: "Japan" },
  { code: "MY", name: "Malaysia" },
  { code: "MV", name: "Maldives" },
  { code: "NP", name: "Nepal" },
  { code: "NL", name: "Netherlands" },
  { code: "NZ", name: "New Zealand" },
  { code: "PK", name: "Pakistan" },
  { code: "PH", name: "Philippines" },
  { code: "RU", name: "Russia" },
  { code: "SA", name: "Saudi Arabia" },
  { code: "SG", name: "Singapore" },
  { code: "ZA", name: "South Africa" },
  { code: "KR", name: "South Korea" },
  { code: "LK", name: "Sri Lanka" },
  { code: "CH", name: "Switzerland" },
  { code: "TH", name: "Thailand" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "GB", name: "United Kingdom" },
  { code: "US", name: "United States" },
  { code: "VN", name: "Vietnam" },
];

export function getCountryOptions(): CountryOption[] {
  return COUNTRY_LIST;
}

export function findCountryByName(name?: string | null): CountryOption | undefined {
  if (!name) return undefined;
  const n = name.trim().toLowerCase();
  return COUNTRY_LIST.find(
    (c) => c.name.toLowerCase() === n || c.code.toLowerCase() === n,
  );
}

export const DEFAULT_COUNTRY = "India";
