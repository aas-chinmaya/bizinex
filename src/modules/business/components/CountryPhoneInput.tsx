"use client";

import { useEffect, useMemo, useState } from "react";

import {
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { useMasterData } from "../setup/hooks/useMasterData";
import type { MasterOption } from "../setup/types";

function dialingCode(country: MasterOption) {
  const code = country.meta?.replace(/\D/g, "");
  return code ? `+${code}` : "";
}

export function CountryFlag({
  country,
  className = "h-4 w-6",
}: {
  country: MasterOption;
  className?: string;
}) {
  const src = country.flagUrl || country.flag;
  if (!src) return null;

  return (
    <img
      src={src}
      alt=""
      className={`${className} rounded-sm border border-slate-200 object-cover`}
    />
  );
}

function splitPhone(value: string, country: MasterOption) {
  const prefix = dialingCode(country);
  if (!prefix) return value;

  const escapedPrefix = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return value.replace(new RegExp(`^${escapedPrefix}\\s*-?\\s*`), "");
}

export default function CountryPhoneInput({
  value,
  onChange,
  disabled,
}: {
  value?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const phoneValue = typeof value === "string" ? value : "";
  const { countries } = useMasterData();
  const dialableCountries = useMemo(
    () => countries.filter((country) => dialingCode(country)),
    [countries]
  );
  const [selectedCountryId, setSelectedCountryId] = useState("");

  const defaultCountry =
    dialableCountries.find((country) => dialingCode(country) === "+91") ??
    dialableCountries[0];
  const manualCountry = dialableCountries.find(
    (country) => country.id === selectedCountryId
  );
  const prefixedCountry = dialableCountries.find((country) =>
    phoneValue.startsWith(`${dialingCode(country)} `) ||
    phoneValue.startsWith(`${dialingCode(country)}-`) ||
    phoneValue.startsWith(dialingCode(country))
  );
  const selectedCountry =
    manualCountry &&
    (!prefixedCountry || dialingCode(manualCountry) === dialingCode(prefixedCountry))
      ? manualCountry
      : prefixedCountry ?? defaultCountry;
  const number = selectedCountry
    ? splitPhone(phoneValue, selectedCountry)
    : phoneValue;
  const formattedPhone =
    selectedCountry && number.trim()
      ? `${dialingCode(selectedCountry)}-${number.trim().replace(/\s+/g, "")}`
      : "";

  useEffect(() => {
    if (selectedCountry && phoneValue && formattedPhone !== phoneValue) {
      onChange(formattedPhone);
    }
  }, [formattedPhone, onChange, phoneValue, selectedCountry]);

  const updatePhone = (country: MasterOption, phoneNumber: string) => {
    setSelectedCountryId(country.id);
    const trimmedNumber = phoneNumber.trim();
    onChange(
      trimmedNumber
        ? `${dialingCode(country)}-${trimmedNumber.replace(/\s+/g, "")}`
        : ""
    );
  };

  return (
    <div className="flex min-w-0">
      <Select
        value={selectedCountry?.id ?? ""}
        onValueChange={(countryId) => {
          const country = dialableCountries.find((item) => item.id === countryId);
          if (country) updatePhone(country, number);
        }}
        disabled={disabled || dialableCountries.length === 0}
      >
        <SelectTrigger
          aria-label="Phone country code"
          className="h-10 w-[112px] shrink-0 rounded-r-none border-r-0 px-2"
        >
          {selectedCountry ? (
            <span className="flex items-center gap-1.5">
              <CountryFlag country={selectedCountry} />
              <span>{dialingCode(selectedCountry)}</span>
            </span>
          ) : (
            <SelectValue placeholder="Code" />
          )}
        </SelectTrigger>
        <SelectContent>
          {dialableCountries.map((country) => (
            <SelectItem key={country.id} value={country.id}>
              <span className="flex items-center gap-2">
                <CountryFlag country={country} />
                <span>{country.name}</span>
                <span className="text-muted">({dialingCode(country)})</span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input
        type="tel"
        inputMode="tel"
        value={number}
        onChange={(event) => {
          if (selectedCountry) {
            updatePhone(selectedCountry, event.currentTarget.value);
          } else {
            onChange(event.currentTarget.value);
          }
        }}
        placeholder="Phone number"
        disabled={disabled}
        className="h-10 min-w-0 rounded-l-none"
      />
    </div>
  );
}
