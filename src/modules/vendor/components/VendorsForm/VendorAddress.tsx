"use client";

import { useEffect } from "react";
import { UseFormReturn } from "react-hook-form";
import { MapPin } from "lucide-react";

import {
  Checkbox,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";

import { FormField } from "@/components/form";
import type { Country, State } from "@/modules/masters/types";
import { fetchCountries, fetchStatesByCountry } from "@/modules/masters/store/countryState.slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

interface Props {
  form: UseFormReturn<any>;
}

const getReferenceValue = (value: unknown) => {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object") return "";

  const reference = value as Record<string, unknown>;
  const referenceValue =
    reference.id ??
    reference._id ??
    reference.countryId ??
    reference.stateId ??
    reference.name;

  return referenceValue == null ? "" : String(referenceValue);
};

const resolveCountryId = (countries: Country[], value: unknown) => {
  const referenceValue = getReferenceValue(value);
  return (
    countries.find(
      (country) =>
        country.id === referenceValue || country.name === referenceValue,
    )?.id ?? referenceValue
  );
};

const resolveStateId = (states: State[], value: unknown) => {
  const referenceValue = getReferenceValue(value);
  return (
    states.find(
      (state) =>
        state.id === referenceValue || state.name === referenceValue,
    )?.id ?? referenceValue
  );
};

const countryFlagSource = (country: Country) =>
  country.flagUrl || (country.flag?.startsWith("http") ? country.flag : null);

const statePlaceholder = (countryId: string, loading?: boolean) => {
  if (loading) return "Loading states...";
  return countryId ? "Select state" : "Select country first";
};

const phoneCountryFields = [
  {
    countryField: "mobileCountryId",
    codeField: "mobileCountryCode",
    manuallySelectedField: "mobileCountryManuallySelected",
  },
  {
    countryField: "vendorPhoneCountryId",
    codeField: "vendorPhoneCountryCode",
    manuallySelectedField: "vendorPhoneCountryManuallySelected",
  },
  {
    countryField: "alternateMobileCountryId",
    codeField: "alternateMobileCountryCode",
    manuallySelectedField: "alternateMobileCountryManuallySelected",
  },
  {
    countryField: "alternatevendorPhoneCountryId",
    codeField: "alternatevendorPhoneCountryCode",
    manuallySelectedField: "alternatevendorPhoneCountryManuallySelected",
  },
] as const;

export default function VendorAddress({ form }: Props) {
  const dispatch = useAppDispatch();
  const {
    countries,
    countriesLoading,
    countryError,
    statesByCountry,
    statesLoadingByCountry,
    stateErrorsByCountry,
  } = useAppSelector((state) => state.countryState);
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

  const sameAsBilling = watch("sameAsBilling") ?? true;
  const billingCountryValue: unknown = watch("addresses.0.countryId") ?? "";
  const shippingCountryValue: unknown = watch("shippingAddress.countryId") ?? "";
  const billingCountryId = resolveCountryId(countries, billingCountryValue);
  const shippingCountryId = resolveCountryId(countries, shippingCountryValue);
  const billingStates = statesByCountry[billingCountryId] ?? [];
  const shippingStates = statesByCountry[shippingCountryId] ?? [];
  const billingStateValue: unknown = watch("addresses.0.stateId") ?? "";
  const shippingStateValue: unknown = watch("shippingAddress.stateId") ?? "";
  const billingStateId = resolveStateId(billingStates, billingStateValue);
  const shippingStateId = resolveStateId(shippingStates, shippingStateValue);
  const billingStatePlaceholder = statePlaceholder(
    billingCountryId,
    statesLoadingByCountry[billingCountryId],
  );
  const shippingStatePlaceholder = statePlaceholder(
    shippingCountryId,
    statesLoadingByCountry[shippingCountryId],
  );

  const handleBillingCountryChange = (countryId: string) => {
    setValue("addresses.0.countryId", countryId);
    setValue("addresses.0.stateId", "");

    const selectedCountry = countries.find(
      (country) => country.id === countryId,
    );
    if (!selectedCountry) return;

    for (const field of phoneCountryFields) {
      if (getValues(`contacts.0.${field.manuallySelectedField}`)) continue;
      setValue(`contacts.0.${field.countryField}`, selectedCountry.id);
      setValue(
        `contacts.0.${field.codeField}`,
        selectedCountry.code.replace(/\D/g, ""),
      );
    }
  };

  useEffect(() => {
    if (billingCountryId && billingCountryId !== getReferenceValue(billingCountryValue)) {
      setValue("addresses.0.countryId", billingCountryId, { shouldDirty: false });
    }
  }, [billingCountryId, billingCountryValue, setValue]);

  useEffect(() => {
    if (shippingCountryId && shippingCountryId !== getReferenceValue(shippingCountryValue)) {
      setValue("shippingAddress.countryId", shippingCountryId, { shouldDirty: false });
    }
  }, [shippingCountryId, setValue, shippingCountryValue]);

  useEffect(() => {
    if (
      billingStates.length &&
      billingStateId &&
      billingStateId !== getReferenceValue(billingStateValue)
    ) {
      setValue("addresses.0.stateId", billingStateId, { shouldDirty: false });
    }
  }, [billingStateId, billingStateValue, billingStates.length, setValue]);

  useEffect(() => {
    if (
      shippingStates.length &&
      shippingStateId &&
      shippingStateId !== getReferenceValue(shippingStateValue)
    ) {
      setValue("shippingAddress.stateId", shippingStateId, { shouldDirty: false });
    }
  }, [setValue, shippingStateId, shippingStateValue, shippingStates.length]);

  useEffect(() => {
    if (
      billingCountryId &&
      !statesByCountry[billingCountryId] &&
      !statesLoadingByCountry[billingCountryId] &&
      !stateErrorsByCountry[billingCountryId]
    ) {
      void dispatch(fetchStatesByCountry(billingCountryId));
    }
  }, [billingCountryId, dispatch, stateErrorsByCountry, statesByCountry, statesLoadingByCountry]);

  useEffect(() => {
    if (
      shippingCountryId &&
      !statesByCountry[shippingCountryId] &&
      !statesLoadingByCountry[shippingCountryId] &&
      !stateErrorsByCountry[shippingCountryId]
    ) {
      void dispatch(fetchStatesByCountry(shippingCountryId));
    }
  }, [dispatch, shippingCountryId, stateErrorsByCountry, statesByCountry, statesLoadingByCountry]);

  const billingAddressLine1Error = ((errors as any).addresses?.[0]?.addressLine1?.message as string | undefined);
  const billingAddressLine2Error = ((errors as any).addresses?.[0]?.addressLine2?.message as string | undefined);
  const billingCountryError = ((errors as any).addresses?.[0]?.countryId?.message as string | undefined);
  const billingStateError = ((errors as any).addresses?.[0]?.stateId?.message as string | undefined);
  const billingCityError = ((errors as any).addresses?.[0]?.cityId?.message as string | undefined);
  const billingPincodeError = ((errors as any).addresses?.[0]?.pincode?.message as string | undefined);
  const billingStatusError = ((errors as any).addresses?.[0]?.status?.message as string | undefined);
  const shippingAddressLine1Error = ((errors as any).shippingAddress?.addressLine1?.message as string | undefined);
  const shippingAddressLine2Error = ((errors as any).shippingAddress?.addressLine2?.message as string | undefined);
  const shippingCountryError = ((errors as any).shippingAddress?.countryId?.message as string | undefined);
  const shippingStateError = ((errors as any).shippingAddress?.stateId?.message as string | undefined);
  const shippingCityError = ((errors as any).shippingAddress?.cityId?.message as string | undefined);
  const shippingPincodeError = ((errors as any).shippingAddress?.pincode?.message as string | undefined);

  return (
    <section className="rounded-3xl bg-primary/10/60 p-1">
      <div className="rounded-[22px] bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-600 text-white">
            <MapPin size={18} />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">Address</h2>
            <p className="text-sm text-slate-500">
              Billing and shipping locations for the vendor.
            </p>
          </div>
        </div>

        <div className="rounded-2xl p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Billing address</h3>
              <p className="text-sm text-slate-500">Primary location used for invoices and records.</p>
            </div>
            <label className="flex cursor-pointer items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-200/80">
              <Checkbox
                checked={sameAsBilling}
                onCheckedChange={(checked) => setValue("sameAsBilling", Boolean(checked))}
              />
              Same as shipping
            </label>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <FormField label="Address Line 1" required error={billingAddressLine1Error}>
                <Input
                  placeholder="Street / Building"
                  className="rounded-xl"
                  {...register("addresses.0.addressLine1")}
                />
              </FormField>
            </div>

            <div className="md:col-span-2">
              <FormField label="Address Line 2" error={billingAddressLine2Error}>
                <Input
                  placeholder="Area / Landmark"
                  className="rounded-xl"
                  {...register("addresses.0.addressLine2")}
                />
              </FormField>
            </div>

            <FormField label="Landmark" error={((errors as any).addresses?.[0]?.landmark?.message as string | undefined)}>
              <Input
                placeholder="Near landmark"
                className="rounded-xl"
                {...register("addresses.0.landmark")}
              />
            </FormField>

            <FormField label="District" error={((errors as any).addresses?.[0]?.district?.message as string | undefined)}>
              <Input
                placeholder="District"
                className="rounded-xl"
                {...register("addresses.0.district")}
              />
            </FormField>

            <FormField label="Country" required error={billingCountryError}>
              <Select
                value={billingCountryId}
                onValueChange={handleBillingCountryChange}
                disabled={countriesLoading}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder={countriesLoading ? "Loading countries..." : "Select country"} />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem key={country.id} value={country.id}>
                      <span className="flex items-center gap-2">
                        {countryFlagSource(country) && (
                          <img
                            src={countryFlagSource(country) ?? ""}
                            alt=""
                            className="h-4 w-5 rounded-sm object-cover"
                          />
                        )}
                        <span>{country.name}</span>
                        <span className="text-muted-foreground">+{country.code}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {countryError && <p className="mt-1 text-sm text-red-600" role="alert">{countryError}</p>}
            </FormField>

            <FormField label="State" required error={billingStateError}>
              <Select
                value={billingStateId}
                onValueChange={(value) => setValue("addresses.0.stateId", value)}
                disabled={!billingCountryId || statesLoadingByCountry[billingCountryId]}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder={billingStatePlaceholder} />
                </SelectTrigger>
                <SelectContent>
                  {billingStates.map((state) => (
                    <SelectItem key={state.id} value={state.id}>
                      {state.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {stateErrorsByCountry[billingCountryId] && (
                <p className="mt-1 text-sm text-red-600" role="alert">
                  {stateErrorsByCountry[billingCountryId]}
                </p>
              )}
            </FormField>

            <FormField label="City" required error={billingCityError}>
              <Input
                placeholder="Bhubaneswar"
                className="rounded-xl"
                {...register("addresses.0.cityId")}
              />
            </FormField>

            <FormField label="Pincode" required error={billingPincodeError}>
              <Input
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                placeholder="751024"
                className="rounded-xl"
                {...register("addresses.0.pincode")}
              />
            </FormField>

            <FormField label="Address Status" error={billingStatusError}>
              <Select
                value={watch("addresses.0.status")}
                onValueChange={(value) => setValue("addresses.0.status", value)}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
          </div>
        </div>

        {!sameAsBilling && (
          <div className="mt-6 border-t border-primary/30 pt-6">
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-slate-900">Shipping address</h3>
              <p className="text-sm text-slate-500">Used when delivering goods to a different location.</p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <FormField label="Address Line 1" required error={shippingAddressLine1Error}>
                  <Input
                    placeholder="Shipping street / building"
                    className="rounded-xl"
                    {...register("shippingAddress.addressLine1")}
                  />
                </FormField>
              </div>

              <div className="md:col-span-2">
                <FormField label="Address Line 2" error={shippingAddressLine2Error}>
                  <Input
                    placeholder="Shipping area / landmark"
                    className="rounded-xl"
                    {...register("shippingAddress.addressLine2")}
                  />
                </FormField>
              </div>

              <FormField label="Landmark" error={((errors as any).shippingAddress?.landmark?.message as string | undefined)}>
                <Input
                  placeholder="Shipping landmark"
                  className="rounded-xl"
                  {...register("shippingAddress.landmark")}
                />
              </FormField>

              <FormField label="District" error={((errors as any).shippingAddress?.district?.message as string | undefined)}>
                <Input
                  placeholder="Shipping district"
                  className="rounded-xl"
                  {...register("shippingAddress.district")}
                />
              </FormField>

              <FormField label="Country" required error={shippingCountryError}>
                <Select
                  value={shippingCountryId}
                  onValueChange={(value) => {
                    setValue("shippingAddress.countryId", value);
                    setValue("shippingAddress.stateId", "");
                  }}
                  disabled={countriesLoading}
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder={countriesLoading ? "Loading countries..." : "Select country"} />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((country) => (
                      <SelectItem key={country.id} value={country.id}>
                        <span className="flex items-center gap-2">
                          {countryFlagSource(country) && (
                            <img
                              src={countryFlagSource(country) ?? ""}
                              alt=""
                              className="h-4 w-5 rounded-sm object-cover"
                            />
                          )}
                          <span>{country.name}</span>
                          <span className="text-muted-foreground">+{country.code}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {countryError && <p className="mt-1 text-sm text-red-600" role="alert">{countryError}</p>}
              </FormField>

              <FormField label="State" required error={shippingStateError}>
                <Select
                  value={shippingStateId}
                  onValueChange={(value) => setValue("shippingAddress.stateId", value)}
                  disabled={!shippingCountryId || statesLoadingByCountry[shippingCountryId]}
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder={shippingStatePlaceholder} />
                  </SelectTrigger>
                  <SelectContent>
                    {shippingStates.map((state) => (
                      <SelectItem key={state.id} value={state.id}>
                        {state.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {stateErrorsByCountry[shippingCountryId] && (
                  <p className="mt-1 text-sm text-red-600" role="alert">
                    {stateErrorsByCountry[shippingCountryId]}
                  </p>
                )}
              </FormField>

              <FormField label="City" required error={shippingCityError}>
                <Input
                  placeholder="Bhubaneswar"
                  className="rounded-xl"
                  {...register("shippingAddress.cityId")}
                />
              </FormField>

              <FormField label="Pincode" required error={shippingPincodeError}>
                <Input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  placeholder="751024"
                  className="rounded-xl"
                  {...register("shippingAddress.pincode")}
                />
              </FormField>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
