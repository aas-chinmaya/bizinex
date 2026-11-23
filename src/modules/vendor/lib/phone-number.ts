import type { Country } from "@/modules/masters/types";

export const normalizePhoneCountryCode = (code: string) =>
  code.replace(/\D/g, "");

export const splitPhoneNumber = (
  value: unknown,
  countries: Country[],
) => {
  const phoneNumber = String(value ?? "").trim();
  const hasInternationalPrefix =
    phoneNumber.startsWith("+") || phoneNumber.startsWith("00");
  const hasSeparatedCountryCode =
    /^\d{1,3}[\s().-]+/.test(phoneNumber);

  if (!hasInternationalPrefix && !hasSeparatedCountryCode) {
    return { phoneNumber, countryId: "" };
  }

  const digits = phoneNumber.replace(/\D/g, "");
  const internationalDigits = phoneNumber.startsWith("00")
    ? digits.slice(2)
    : digits;
  const matchingCountry = countries
    .filter((country) =>
      internationalDigits.startsWith(
        normalizePhoneCountryCode(country.code),
      ),
    )
    .sort(
      (left, right) =>
        normalizePhoneCountryCode(right.code).length -
        normalizePhoneCountryCode(left.code).length,
    )[0];

  if (!matchingCountry) {
    return { phoneNumber, countryId: "" };
  }

  return {
    phoneNumber: internationalDigits.slice(
      normalizePhoneCountryCode(matchingCountry.code).length,
    ),
    countryId: matchingCountry.id,
  };
};

export const formatPhoneNumberWithCountryCode = (
  value: unknown,
  countryCode: unknown,
) => {
  const phoneNumber = String(value ?? "").trim();
  if (!phoneNumber) return "";

  const digits = phoneNumber.replace(/\D/g, "");
  const normalizedCountryCode =
    typeof countryCode === "string"
      ? normalizePhoneCountryCode(countryCode)
      : "";

  if (phoneNumber.startsWith("+") || phoneNumber.startsWith("00")) {
    const internationalDigits = phoneNumber.startsWith("00")
      ? digits.slice(2)
      : digits;
    if (
      normalizedCountryCode &&
      internationalDigits.startsWith(normalizedCountryCode)
    ) {
      return `+${normalizedCountryCode}-${internationalDigits.slice(normalizedCountryCode.length)}`;
    }
    return `+${internationalDigits}`;
  }

  const nationalDigits =
    normalizedCountryCode &&
    new RegExp(`^${normalizedCountryCode}[\\s().-]+`).test(phoneNumber)
      ? digits.slice(normalizedCountryCode.length)
      : digits;

  return normalizedCountryCode
    ? `+${normalizedCountryCode}-${nationalDigits}`
    : phoneNumber;
};
