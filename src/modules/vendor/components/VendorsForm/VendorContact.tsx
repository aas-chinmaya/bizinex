"use client";

import { useEffect } from "react";
import type { UseFormReturn } from "react-hook-form";
import { UserRound } from "lucide-react";

import {
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { FormField } from "@/components/form";
import type { Country } from "@/modules/masters/types";
import { fetchCountries } from "@/modules/masters/store/countryState.slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  normalizePhoneCountryCode,
  splitPhoneNumber,
} from "@/modules/vendor/lib/phone-number";

interface Props {
  form: UseFormReturn<any>;
}

interface PhoneFieldProps {
  countries: Country[];
  countryId: string;
  error?: string;
  label: string;
  name: string;
  placeholder: string;
  required?: boolean;
  register: UseFormReturn<any>["register"];
  onCountryChange: (countryId: string) => void;
}

const phoneFields = [
  { name: "contacts.0.mobile", countryField: "mobileCountryId", codeField: "mobileCountryCode", manuallySelectedField: "mobileCountryManuallySelected" },
  { name: "contacts.0.vendorPhone", countryField: "vendorPhoneCountryId", codeField: "vendorPhoneCountryCode", manuallySelectedField: "vendorPhoneCountryManuallySelected" },
  { name: "contacts.0.alternateMobile", countryField: "alternateMobileCountryId", codeField: "alternateMobileCountryCode", manuallySelectedField: "alternateMobileCountryManuallySelected" },
  { name: "contacts.0.alternatevendorPhone", countryField: "alternatevendorPhoneCountryId", codeField: "alternatevendorPhoneCountryCode", manuallySelectedField: "alternatevendorPhoneCountryManuallySelected" },
] as const;

function countryFlagSource(country: Country) {
  return country.flagUrl || (country.flag?.startsWith("http") ? country.flag : null);
}

function PhoneField({
  countries,
  countryId,
  error,
  label,
  name,
  placeholder,
  required,
  register,
  onCountryChange,
}: PhoneFieldProps) {
  const selectedCountry = countries.find((country) => country.id === countryId);

  return (
    <FormField label={label} required={required} error={error}>
      <div className="flex gap-2">
        <Select value={countryId} onValueChange={onCountryChange} disabled={countries.length === 0}>
          <SelectTrigger className="w-28 shrink-0 rounded-xl px-2">
            <SelectValue placeholder="Code">
              {selectedCountry && (
                <span className="flex items-center gap-2">
                  {countryFlagSource(selectedCountry) && (
                    <img
                      src={countryFlagSource(selectedCountry) ?? ""}
                      alt=""
                      className="h-4 w-5 shrink-0 rounded-sm object-cover"
                    />
                  )}
                  <span>+{normalizePhoneCountryCode(selectedCountry.code)}</span>
                </span>
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {countries.map((country) => (
              <SelectItem key={country.id} value={country.id}>
                <span className="flex items-center gap-2">
                  {countryFlagSource(country) && (
                    <img
                      src={countryFlagSource(country) ?? ""}
                      alt=""
                      className="h-4 w-5 shrink-0 rounded-sm object-cover"
                    />
                  )}
                  <span className="truncate">{country.name}</span>
                  <span>+{normalizePhoneCountryCode(country.code)}</span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          type="tel"
          inputMode="numeric"
          placeholder={placeholder}
          className="rounded-xl"
          {...register(name)}
        />
      </div>
    </FormField>
  );
}

export default function VendorContact({ form }: Props) {
  const dispatch = useAppDispatch();
  const { countries, countryError } = useAppSelector((state) => state.countryState);
  const {
    register,
    watch,
    getValues,
    setValue,
    formState: { errors },
  } = form;

  useEffect(() => {
    if (countries.length === 0) void dispatch(fetchCountries());
  }, [countries.length, dispatch]);

  const addressCountryId = watch("addresses.0.countryId") ?? "";
  const parsedPhoneCountryId = (name: string) =>
    splitPhoneNumber(watch(name), countries).countryId;
  const defaultPhoneCountry =
    countries.find((country) => country.id === addressCountryId || country.name === addressCountryId) ??
    countries.find((country) => country.code === "91" || country.name === "India") ??
    countries[0];
  const getPhoneCountryId = (name: string) => {
    const field = phoneFields.find((phoneField) => phoneField.name === name);
    if (!field) return defaultPhoneCountry?.id ?? "";

    const selectedCountryId = watch(`contacts.0.${field.countryField}`);
    const selectedCountryCode = watch(`contacts.0.${field.codeField}`);
    return (
      countries.find(
        (country) => country.id === parsedPhoneCountryId(name),
      )?.id ??
      countries.find((country) => country.id === selectedCountryId)?.id ??
      countries.find(
        (country) =>
          normalizePhoneCountryCode(country.code) ===
          normalizePhoneCountryCode(String(selectedCountryCode ?? "")),
      )?.id ??
      defaultPhoneCountry?.id ??
      ""
    );
  };
  const setPhoneCountryId = (
    countryField: string,
    codeField: string,
    countryId: string,
  ) => {
    const country = countries.find((item) => item.id === countryId);
    setValue(`contacts.0.${countryField}`, countryId, { shouldDirty: true });
    setValue(
      `contacts.0.${codeField}`,
      country ? normalizePhoneCountryCode(country.code) : "",
      { shouldDirty: true },
    );
    const field = phoneFields.find(
      (phoneField) => phoneField.countryField === countryField,
    );
    if (field) {
      setValue(
        `contacts.0.${field.manuallySelectedField}`,
        true,
        { shouldDirty: true },
      );
    }
  };
  const contactErrors = errors.contacts as any;

  useEffect(() => {
    if (!countries.length || !defaultPhoneCountry) return;

    for (const field of phoneFields) {
      const currentCountryId = getValues(`contacts.0.${field.countryField}`);
      const currentCountry = countries.find(
        (country) => country.id === currentCountryId,
      );
      const currentCountryCode = getValues(`contacts.0.${field.codeField}`);
      const countryFromCode = countries.find(
        (country) =>
          normalizePhoneCountryCode(country.code) ===
          normalizePhoneCountryCode(String(currentCountryCode ?? "")),
      );
      const parsedPhone = splitPhoneNumber(
        getValues(field.name),
        countries,
      );
      const country =
        countries.find((item) => item.id === parsedPhone.countryId) ??
        currentCountry ??
        countryFromCode ??
        defaultPhoneCountry;

      if (parsedPhone.countryId) {
        setValue(field.name, parsedPhone.phoneNumber, { shouldDirty: false });
      }
      setValue(`contacts.0.${field.countryField}`, country.id, {
        shouldDirty: false,
      });
      setValue(
        `contacts.0.${field.codeField}`,
        normalizePhoneCountryCode(country.code),
        { shouldDirty: false },
      );
      const currentCountryWasManuallySelected = getValues(
        `contacts.0.${field.manuallySelectedField}`,
      );
      setValue(
        `contacts.0.${field.manuallySelectedField}`,
        Boolean(currentCountryWasManuallySelected) ||
          country.id !== defaultPhoneCountry.id,
        { shouldDirty: false },
      );
    }
  }, [
    countries,
    defaultPhoneCountry,
    getValues,
    setValue,
  ]);

  return (
    <section className="rounded-3xl bg-primary/20/60 p-1">
      <div className="rounded-[22px] bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white">
            <UserRound size={18} />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Primary Contact
            </h2>
            <p className="text-sm text-slate-500">Main person to reach</p>
          </div>
        </div>

        {countryError && (
          <p className="mb-4 text-sm text-red-600" role="alert">
            {countryError}
          </p>
        )}

        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            label="Contact Person Name"
            required
            error={contactErrors?.[0]?.name?.message}
          >
            <Input
              placeholder="Rahul Sharma"
              className="rounded-xl"
              {...register("contacts.0.name")}
            />
          </FormField>

          <FormField
            label="Designation"
            error={contactErrors?.[0]?.designation?.message}
          >
            <Input
              placeholder="Sales Manager"
              className="rounded-xl"
              {...register("contacts.0.designation")}
            />
          </FormField>

          <PhoneField
            label="Person Mobile"
            required
            name="contacts.0.mobile"
            placeholder="9876543210"
            countries={countries}
            countryId={getPhoneCountryId("contacts.0.mobile")}
            onCountryChange={(countryId) =>
              setPhoneCountryId(
                "mobileCountryId",
                "mobileCountryCode",
                countryId,
              )
            }
            error={contactErrors?.[0]?.mobile?.message}
            register={register}
          />

          <PhoneField
            label="Vendor Phone"
            name="contacts.0.vendorPhone"
            placeholder="Vendor phone"
            countries={countries}
            countryId={getPhoneCountryId("contacts.0.vendorPhone")}
            onCountryChange={(countryId) =>
              setPhoneCountryId(
                "vendorPhoneCountryId",
                "vendorPhoneCountryCode",
                countryId,
              )
            }
            error={contactErrors?.[0]?.vendorPhone?.message}
            register={register}
          />

          <FormField
            label="Contact Person Email"
            error={contactErrors?.[0]?.contactemail?.message}
          >
            <Input
              type="email"
              placeholder="contact@vendor.com"
              className="rounded-xl"
              {...register("contacts.0.contactemail")}
            />
          </FormField>

          <FormField
            label="Vendor Email"
            error={contactErrors?.[0]?.email?.message}
          >
            <Input
              type="email"
              placeholder="vendor@company.com"
              className="rounded-xl"
              {...register("contacts.0.email")}
            />
          </FormField>

          <PhoneField
            label=" Person Alternate Mobile"
            name="contacts.0.alternateMobile"
            placeholder="Alternate mobile"
            countries={countries}
            countryId={getPhoneCountryId("contacts.0.alternateMobile")}
            onCountryChange={(countryId) =>
              setPhoneCountryId(
                "alternateMobileCountryId",
                "alternateMobileCountryCode",
                countryId,
              )
            }
            error={contactErrors?.[0]?.alternateMobile?.message}
            register={register}
          />

          <PhoneField
            label="Alternate Vendor Phone"
            name="contacts.0.alternatevendorPhone"
            placeholder="Alternate vendor phone"
            countries={countries}
            countryId={getPhoneCountryId("contacts.0.alternatevendorPhone")}
            onCountryChange={(countryId) =>
              setPhoneCountryId(
                "alternatevendorPhoneCountryId",
                "alternatevendorPhoneCountryCode",
                countryId,
              )
            }
            error={contactErrors?.[0]?.alternatevendorPhone?.message}
            register={register}
          />

          <FormField
            label="Website"
            error={contactErrors?.[0]?.website?.message}
          >
            <Input
              type="url"
              placeholder="https://vendor-website.com"
              className="rounded-xl"
              {...register("contacts.0.website")}
            />
          </FormField>

        </div>
      </div>
    </section>
  );
}
