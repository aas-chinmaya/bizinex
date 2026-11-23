
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Button,
  Card,
  CardHeader,
  CardContent,
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Textarea,
} from "@/components/ui";

import { FormField } from "@/components/form";
import { notify } from "@/lib/toast";
import type { Country } from "@/modules/masters/types";

import {
  fetchCountries,
  fetchStatesByCountry,
} from "@/modules/masters/store/countryState.slice";

import { useAppDispatch, useAppSelector } from "@/store/hooks";

import {
  customerSchema,
  CustomerFormData,
  getPanFromGstin,
} from "../validation";

import { customersService } from "../services/customers.service";

const emptyAddress = {
  type: "BILLING",
  label: "",
  contactPerson: "",
  contactNumber: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  city: "",
  district: "",
  state: "",
  stateCode: "",
  country: "",
  pincode: "",
  isDefault: true,
  isActive: true,
};

function getCustomerAddresses(data: any) {
  const source = data?.customer || data;

  const addresses =
    source?.addresses ||
    source?.customerAddresses ||
    source?.address;

  const addressList = Array.isArray(addresses)
    ? addresses
    : addresses
      ? [addresses]
      : [];

  return (addressList.length ? addressList : [emptyAddress]).map(
    (address: any) => ({
      id: address.id,
      type: address.type || "BILLING",
      label: address.label || "",
      contactPerson: address.contactPerson || "",
      contactNumber: address.contactNumber || "",
      addressLine1: address.addressLine1 || address.line1 || "",
      addressLine2: address.addressLine2 || address.line2 || "",
      landmark: address.landmark || "",
      city: address.city || "",
      district: address.district || "",
      state: address.state || "",
      stateCode: address.stateCode || "",
      country: address.country || "",
      pincode: address.pincode || address.pinCode || "",
      isDefault: address.isDefault !== false,
      isActive: address.isActive !== false,
    }),
  );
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

function getMobileDetails(
  mobile: string,
  countries: Country[],
  countryName: string,
) {
  const normalizedMobile = mobile.trim();
  const dashedNumber = normalizedMobile.match(/^\+?(\d+)\s*-\s*(.*)$/);

  if (normalizedMobile.startsWith("+") || normalizedMobile.startsWith("00")) {
    const digits = normalizedMobile.replace(/\D/g, "");
    const internationalDigits = normalizedMobile.startsWith("00")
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

    if (matchingCountry) {
      return {
        mobile: internationalDigits
          .slice(matchingCountry.code.replace(/\D/g, "").length)
          .replace(/\D/g, ""),
        countryId: matchingCountry.id,
      };
    }
  }

  if (dashedNumber) {
    const code = dashedNumber[1].replace(/\D/g, "");
    const matchingCountry = countries.find(
      (country) => country.code.replace(/\D/g, "") === code,
    );

    if (matchingCountry) {
      return {
        mobile: dashedNumber[2].replace(/\D/g, ""),
        countryId: matchingCountry.id,
      };
    }
  }

  return {
    mobile: normalizedMobile.replace(/\D/g, ""),
    countryId:
      countries.find(
        (country) =>
          country.id === countryName ||
          country.name === countryName ||
          country.code === countryName,
      )?.id ?? "",
  };
}

export default function EditCustomers() {
  const router = useRouter();
  const params = useParams();
  const customerId = params?.id as string;

  const dispatch = useAppDispatch();

  const { user } = useAppSelector((state) => state.auth);

  const {
    countries,
    countriesLoading,
    countryError,
    statesByCountry,
    statesLoadingByCountry,
    stateErrorsByCountry,
  } = useAppSelector((state) => state.countryState);

  const [mobileCountryId, setMobileCountryId] = useState("");
  const [alternateMobileCountryId, setAlternateMobileCountryId] =
    useState("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      customerCode: "",
      customerType: "WALK_IN",
      name: "",
      companyName: "",
      mobile: "",
      alternateMobile: "",
      email: "",
      gstin: "",
      pan: "",
      creditLimit: 0,
      creditDays: 0,
      openingBalance: 0,
      outstandingBalance: 0,
      rewardPoints: 0,
      isActive: true,
      notes: "",
      addresses: [
        {
          type: "BILLING",
          label: "",
          contactPerson: "",
          contactNumber: "",
          addressLine1: "",
          addressLine2: "",
          landmark: "",
          city: "",
          district: "",
          state: "",
          stateCode: "",
          country: "",
          pincode: "",
          isDefault: true,
          isActive: true,
        },
      ],
    },
  });

  const addressCountry = watch("addresses.0.country");
  const addressState = watch("addresses.0.state");

  const selectedAddressCountry = countries.find(
    (country) =>
      String(country.id) === String(addressCountry) ||
      country.name === addressCountry ||
      country.code === addressCountry,
  );

  const selectedAddressCountryId = selectedAddressCountry?.id;

  const addressCountryKey = selectedAddressCountryId
    ? String(selectedAddressCountryId)
    : "";

  // Only show states belonging to the selected address country.
  const states = addressCountryKey
    ? (statesByCountry[addressCountryKey] ?? [])
    : [];

  const statesLoading = addressCountryKey
    ? (statesLoadingByCountry[addressCountryKey] ?? false)
    : false;

  const stateError = addressCountryKey
    ? (stateErrorsByCountry[addressCountryKey] ?? null)
    : null;

  const selectedMobileCountry = countries.find(
    (country) => String(country.id) === String(mobileCountryId),
  );

  const selectedAlternateMobileCountry = countries.find(
    (country) =>
      String(country.id) === String(alternateMobileCountryId),
  );

  const selectedState = states.find(
    (item) =>
      String(item.id) === String(addressState) ||
      item.name === addressState ||
      item.stateCode === addressState,
  );

  // Fetch customer and countries.
  useEffect(() => {
    let cancelled = false;

    async function fetchCustomer() {
      if (!customerId) return;

      try {
        const [availableCountries, customer] = await Promise.all([
          dispatch(fetchCountries()).unwrap(),
          customersService.getCustomer(customerId),
        ]);

        if (cancelled) return;

        const data = customer?.data || customer;

        if (!data) {
          notify.error("Customer details not found.");
          return;
        }

        const addresses = getCustomerAddresses(data);

        const mobileDetails = getMobileDetails(
          String(data.mobile ?? ""),
          availableCountries,
          addresses[0]?.country || "",
        );

        const alternateMobileDetails = getMobileDetails(
          String(data.alternateMobile ?? ""),
          availableCountries,
          "",
        );

        reset({
          customerCode: data.customerCode || "",
          customerType: data.customerType || "WALK_IN",
          name: data.name || "",
          companyName: data.companyName || "",
          mobile: mobileDetails.mobile,
          alternateMobile: alternateMobileDetails.mobile,
          email: data.email || "",
          gstin: data.gstin || "",
          pan: data.pan || "",
          creditLimit: Number(data.creditLimit ?? 0),
          creditDays: Number(data.creditDays ?? 0),
          openingBalance: Number(data.openingBalance ?? 0),
          outstandingBalance: Number(data.outstandingBalance ?? 0),
          rewardPoints: Number(data.rewardPoints ?? 0),
          isActive: Boolean(data.isActive),
          notes: data.notes || "",
          addresses,
        });

        setMobileCountryId(mobileDetails.countryId);
        setAlternateMobileCountryId(
          alternateMobileDetails.countryId,
        );
      } catch {
        if (!cancelled) {
          notify.error("Failed to fetch customer details.");
        }
      }
    }

    void fetchCustomer();

    return () => {
      cancelled = true;
    };
  }, [customerId, dispatch, reset]);

  // Fetch states only when the selected country's states aren't cached.
  useEffect(() => {
    if (!selectedAddressCountryId) return;

    const countryId = String(selectedAddressCountryId);

    if (
      statesByCountry[countryId] !== undefined ||
      statesLoadingByCountry[countryId]
    ) {
      return;
    }

    void dispatch(fetchStatesByCountry(countryId));
  }, [
    dispatch,
    selectedAddressCountryId,
    statesByCountry,
    statesLoadingByCountry,
  ]);

  async function onSubmit(data: CustomerFormData) {
    try {
      const payload = {
        ...data,
        mobile: selectedMobileCountry
          ? `${selectedMobileCountry.code.replace(/^\+/, "")}-${data.mobile}`
          : data.mobile,
        alternateMobile:
          selectedAlternateMobileCountry && data.alternateMobile
            ? `${selectedAlternateMobileCountry.code.replace(/^\+/, "")}-${data.alternateMobile}`
            : data.alternateMobile,
        updatedBy: user?.id || "",
        addresses: data.addresses.map((address) => ({
          customerId,
          ...address,
        })),
      };

      if (!payload.updatedBy) {
        notify.error("User session is missing. Please login again.");
        return;
      }

      await customersService.updateCustomer(customerId, payload);

      notify.success("Customer updated successfully.");
      router.push("/customers/all-customers");
    } catch {
      notify.error("Failed to update customer. Please try again.");
    }
  }

  const handleDelete = async () => {
    if (!customerId) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this customer?",
    );

    if (!confirmDelete) return;

    try {
      await customersService.deleteCustomer(customerId);

      notify.success("Customer deleted successfully.");
      router.push("/customers/all-customers");
    } catch {
      notify.error("Failed to delete customer. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Basic Information</h3>
          <p className="text-sm text-muted">
            Update customer identity and profile details.
          </p>
        </CardHeader>

        <CardContent className="grid gap-5 md:grid-cols-2">
          <FormField
            label="Customer Code"
            error={errors.customerCode?.message}
          >
            <Input
              placeholder="CUST001"
              {...register("customerCode")}
            />
          </FormField>

          <FormField
            label="Customer Type"
            error={errors.customerType?.message}
          >
            <Select
              value={watch("customerType")}
              onValueChange={(value) =>
                setValue(
                  "customerType",
                  value as "WALK_IN" | "REGULAR" | "WHOLESALE",
                )
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="WALK_IN">WALK_IN</SelectItem>
                <SelectItem value="REGULAR">REGULAR</SelectItem>
                <SelectItem value="WHOLESALE">WHOLESALE</SelectItem>
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            label="Customer Name"
            required
            error={errors.name?.message}
          >
            <Input placeholder="John Doe" {...register("name")} />
          </FormField>

          <FormField
            label="Company Name"
            error={errors.companyName?.message}
          >
            <Input
              placeholder="Acme Traders"
              {...register("companyName")}
            />
          </FormField>
        </CardContent>
      </Card>

      {/* Address */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Address</h3>
          <p className="text-sm text-muted">
            Add the customer's contact and location details.
          </p>
        </CardHeader>

        <CardContent className="grid gap-5">
          <FormField
            label="Address Line 1"
            error={errors.addresses?.[0]?.addressLine1?.message}
          >
            <Input
              placeholder="Street / building"
              {...register("addresses.0.addressLine1")}
            />
          </FormField>

          <FormField
            label="Address Line 2"
            error={errors.addresses?.[0]?.addressLine2?.message}
          >
            <Input
              placeholder="Area / locality"
              {...register("addresses.0.addressLine2")}
            />
          </FormField>

          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              label="Landmark"
              error={errors.addresses?.[0]?.landmark?.message}
            >
              <Input
                placeholder="Nearby landmark"
                {...register("addresses.0.landmark")}
              />
            </FormField>

            <FormField
              label="City"
              error={errors.addresses?.[0]?.city?.message}
            >
              <Input
                placeholder="City"
                {...register("addresses.0.city")}
              />
            </FormField>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <FormField
              label="District"
              error={errors.addresses?.[0]?.district?.message}
            >
              <Input
                placeholder="District"
                {...register("addresses.0.district")}
              />
            </FormField>

            <FormField
              label="Country"
              error={errors.addresses?.[0]?.country?.message}
            >
              <Select
                value={selectedAddressCountry?.id ?? ""}
                onValueChange={(countryId) => {
                  const country = countries.find(
                    (item) => String(item.id) === String(countryId),
                  );

                  if (!country) return;

                  setValue("addresses.0.country", country.name, {
                    shouldValidate: true,
                    shouldDirty: true,
                  });

                  setValue("addresses.0.state", "", {
                    shouldValidate: true,
                    shouldDirty: true,
                  });

                  setValue("addresses.0.stateCode", "", {
                    shouldValidate: true,
                    shouldDirty: true,
                  });

                  setMobileCountryId(String(country.id));
                  setAlternateMobileCountryId(String(country.id));
                }}
                disabled={countriesLoading}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      countriesLoading
                        ? "Loading countries..."
                        : "Select country"
                    }
                  />
                </SelectTrigger>

                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem
                      key={country.id}
                      value={String(country.id)}
                    >
                      {country.name} (+{country.code.replace(/^\+/, "")})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {countryError && (
                <p className="text-sm text-red-600">{countryError}</p>
              )}
            </FormField>

            <FormField
              label="State"
              error={errors.addresses?.[0]?.state?.message}
            >
              <Select
                value={selectedState ? String(selectedState.id) : ""}
                onValueChange={(stateId) => {
                  const selected = states.find(
                    (item) => String(item.id) === String(stateId),
                  );

                  if (!selected) return;

                  setValue("addresses.0.state", selected.name, {
                    shouldValidate: true,
                    shouldDirty: true,
                  });

                  setValue(
                    "addresses.0.stateCode",
                    selected.stateCode ?? "",
                    {
                      shouldValidate: true,
                      shouldDirty: true,
                    },
                  );
                }}
                disabled={!selectedAddressCountryId || statesLoading}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      statesLoading ? "Loading states..." : "Select state"
                    }
                  />
                </SelectTrigger>

                <SelectContent>
                  {states.map((item) => (
                    <SelectItem
                      key={item.id}
                      value={String(item.id)}
                    >
                      {item.name}
                      {item.stateCode ? ` (${item.stateCode})` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {stateError && (
                <p className="text-sm text-red-600">{stateError}</p>
              )}
            </FormField>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              label="Pincode"
              error={errors.addresses?.[0]?.pincode?.message}
            >
              <Input
                placeholder="751024"
                {...register("addresses.0.pincode")}
              />
            </FormField>

            <FormField label="Default Address">
              <div className="flex h-10 items-center gap-6">
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="defaultAddress"
                    value="YES"
                    checked={watch("addresses.0.isDefault") === true}
                    onChange={() =>
                      setValue("addresses.0.isDefault", true, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                    }
                    className="h-4 w-4 accent-primary"
                  />
                  Yes
                </label>

                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="defaultAddress"
                    value="NO"
                    checked={watch("addresses.0.isDefault") === false}
                    onChange={() =>
                      setValue("addresses.0.isDefault", false, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                    }
                    className="h-4 w-4 accent-primary"
                  />
                  No
                </label>
              </div>
            </FormField>
          </div>
        </CardContent>
      </Card>

      {/* Contact & Tax */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Contact & Tax</h3>
          <p className="text-sm text-muted">
            Update phone, email and GST information.
          </p>
        </CardHeader>

        <CardContent className="grid gap-5 md:grid-cols-2">
          <FormField
            label="Mobile"
            required
            error={errors.mobile?.message}
          >
            <div className="flex">
              <Select
                value={mobileCountryId}
                onValueChange={setMobileCountryId}
                disabled={countriesLoading}
              >
                <SelectTrigger
                  className="w-28 shrink-0 rounded-r-none"
                  aria-label="Mobile country code"
                >
                  {selectedMobileCountry ? (
                    <div className="flex min-w-0 items-center gap-2">
                      {getCountryFlag(selectedMobileCountry)}
                      +{selectedMobileCountry.code.replace(/^\+/, "")}
                    </div>
                  ) : (
                    <SelectValue placeholder="Code" />
                  )}
                </SelectTrigger>

                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem
                      key={country.id}
                      value={String(country.id)}
                    >
                      <span className="flex items-center gap-2">
                        {getCountryFlag(country)}
                        {country.name} (+{country.code.replace(/^\+/, "")})
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input
                className="rounded-l-none"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="9876543210"
                {...register("mobile")}
              />
            </div>

            {countryError && (
              <p className="text-sm text-red-600">{countryError}</p>
            )}
          </FormField>

          <FormField
            label="Alternate Mobile"
            error={errors.alternateMobile?.message}
          >
            <div className="flex">
              <Select
                value={alternateMobileCountryId}
                onValueChange={setAlternateMobileCountryId}
                disabled={countriesLoading}
              >
                <SelectTrigger
                  className="w-28 shrink-0 rounded-r-none"
                  aria-label="Alternate mobile country code"
                >
                  {selectedAlternateMobileCountry ? (
                    <div className="flex min-w-0 items-center gap-2">
                      {getCountryFlag(selectedAlternateMobileCountry)}
                      +{selectedAlternateMobileCountry.code.replace(/^\+/, "")}
                    </div>
                  ) : (
                    <SelectValue placeholder="Code" />
                  )}
                </SelectTrigger>

                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem
                      key={country.id}
                      value={String(country.id)}
                    >
                      <span className="flex items-center gap-2">
                        {getCountryFlag(country)}
                        {country.name} (+{country.code.replace(/^\+/, "")})
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input
                className="rounded-l-none"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="Optional"
                {...register("alternateMobile")}
              />
            </div>
          </FormField>

          <FormField label="Email" error={errors.email?.message}>
            <Input
              placeholder="name@example.com"
              {...register("email")}
            />
          </FormField>

          <FormField label="GSTIN" error={errors.gstin?.message}>
            <Input
              placeholder="22AAAAA0000A1Z5"
              {...register("gstin", {
                onChange: (event) => {
                  const pan = getPanFromGstin(event.target.value);

                  if (pan) {
                    setValue("pan", pan, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }
                },
              })}
            />
          </FormField>

          <FormField label="PAN" error={errors.pan?.message}>
            <Input
              placeholder="ABCDE1234F"
              {...register("pan")}
            />
          </FormField>
        </CardContent>
      </Card>

      {/* Credit & Status */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Credit & Status</h3>
          <p className="text-sm text-muted">
            Update credit limits, balances and customer status.
          </p>
        </CardHeader>

        <CardContent className="grid gap-5 md:grid-cols-3">
          <FormField
            label="Credit Limit"
            error={errors.creditLimit?.message}
          >
            <Input
              type="number"
              step="0.01"
              {...register("creditLimit", { valueAsNumber: true })}
            />
          </FormField>

          <FormField
            label="Credit Days"
            error={errors.creditDays?.message}
          >
            <Input
              type="number"
              {...register("creditDays", { valueAsNumber: true })}
            />
          </FormField>

          <FormField
            label="Opening Balance"
            error={errors.openingBalance?.message}
          >
            <Input
              type="number"
              step="0.01"
              {...register("openingBalance", { valueAsNumber: true })}
            />
          </FormField>

          <FormField
            label="Outstanding Balance"
            error={errors.outstandingBalance?.message}
          >
            <Input
              type="number"
              step="0.01"
              {...register("outstandingBalance", { valueAsNumber: true })}
            />
          </FormField>

          <FormField
            label="Reward Points"
            error={errors.rewardPoints?.message}
          >
            <Input
              type="number"
              {...register("rewardPoints", { valueAsNumber: true })}
            />
          </FormField>

          <FormField label="Status" error={errors.isActive?.message}>
            <Select
              value={watch("isActive") ? "ACTIVE" : "INACTIVE"}
              onValueChange={(value) =>
                setValue("isActive", value === "ACTIVE")
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="INACTIVE">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
        </CardContent>
      </Card>

      {/* Notes */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Notes</h3>
          <p className="text-sm text-muted">
            Update internal notes for this customer.
          </p>
        </CardHeader>

        <CardContent>
          <FormField label="Notes" error={errors.notes?.message}>
            <Textarea
              placeholder="Enter notes"
              {...register("notes")}
            />
          </FormField>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.push("/customers/all-customers")}
        >
          Cancel
        </Button>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Updating..." : "Update Customer"}
        </Button>
      </div>
    </form>
  );
}
