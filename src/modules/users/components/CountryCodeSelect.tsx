"use client";

import type { Country } from "@/modules/masters/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CountryCodeSelectProps {
  countries: Country[];
  countryId: string;
  loading: boolean;
  onCountryChange: (countryId: string) => void;
}

function getCountryFlag(country: Country) {
  const flagValue = country.flagUrl ?? country.flag;
  const flagType = country.flagType?.toLowerCase();
  const imageType = flagType?.replace(/^\./, "");
  const mimeType = imageType?.startsWith("image/")
    ? imageType
    : imageType === "jpg"
      ? "image/jpeg"
      : `image/${imageType || "png"}`;
  const isBase64 = Boolean(
    flagValue &&
      flagValue.length > 32 &&
      /^[A-Za-z0-9+/]+={0,2}$/.test(flagValue),
  );
  const flagSource = flagValue
    ? /^(https?:|data:|blob:|\/|\.\/)/i.test(flagValue)
      ? flagValue
      : isBase64
        ? `data:${mimeType};base64,${flagValue}`
        : flagValue
    : null;

  return flagSource ? (
    <img
      src={flagSource}
      alt=""
      className="h-4 w-6 rounded-sm object-cover"
    />
  ) : (
    <span className="text-xs font-medium">{country.code}</span>
  );
}

export function getContactNumberParts(contact: string, countries: Country[]) {
  const normalized = contact.trim();
  if (!normalized.startsWith("+") && !normalized.startsWith("00")) {
    return { contact, countryId: "" };
  }

  const digits = normalized.replace(/\D/g, "");
  const internationalDigits = normalized.startsWith("00")
    ? digits.slice(2)
    : digits;
  const matchingCountry = countries
    .filter((country) =>
      internationalDigits.startsWith(country.code.replace(/\D/g, "")),
    )
    .sort(
      (left, right) =>
        right.code.replace(/\D/g, "").length -
        left.code.replace(/\D/g, "").length,
    )[0];

  if (!matchingCountry) return { contact, countryId: "" };

  return {
    contact: internationalDigits
      .slice(matchingCountry.code.replace(/\D/g, "").length),
    countryId: matchingCountry.id,
  };
}

export function CountryCodeSelect({
  countries,
  countryId,
  loading,
  onCountryChange,
}: CountryCodeSelectProps) {
  const selectedCountry = countries.find((country) => country.id === countryId);

  return (
    <Select
      value={countryId}
      onValueChange={onCountryChange}
      disabled={loading}
    >
      <SelectTrigger
        className="w-28 shrink-0 rounded-r-none"
        aria-label="Contact country code"
      >
        {selectedCountry ? (
          <div className="flex min-w-0 items-center gap-2">
            {getCountryFlag(selectedCountry)}
            +{selectedCountry.code.replace(/^\+/, "")}
          </div>
        ) : (
          <SelectValue placeholder={loading ? "Loading..." : "Code"} />
        )}
      </SelectTrigger>
      <SelectContent>
        {countries.map((country) => (
          <SelectItem key={country.id} value={country.id}>
            <span className="flex items-center gap-2">
              {getCountryFlag(country)}
              {country.name} (+{country.code.replace(/^\+/, "")})
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
