"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Info, MapPin } from "lucide-react";

import {
  Button,
  Checkbox,
  Input,
  Label,
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import {
  useLocationOptions,
  useMasterData,
} from "@/modules/business/setup/hooks/useMasterData";
import { notify } from "@/lib/toast";
import { cn } from "@/components/ui/utils";

export interface InvoiceAddress {
  addressLine1: string;
  addressLine2: string;
  countryId: string;
  country: string;
  stateId: string;
  state: string;
  cityId: string;
  city: string;
  pincode: string;
  isPrimary: boolean;
}

interface InvoiceAddressDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (address: InvoiceAddress) => Promise<void>;
}

export function InvoiceAddressDialog({
  open,
  onOpenChange,
  onSave,
}: InvoiceAddressDialogProps) {
  const { countries } = useMasterData();
  const [countryId, setCountryId] = useState("");
  const [stateId, setStateId] = useState("");
  const [cityId, setCityId] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [pincode, setPincode] = useState("");
  const [isPrimary, setIsPrimary] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const { states, cities, loadingStates, loadingCities } = useLocationOptions(
    countryId,
    stateId,
  );

  useEffect(() => {
    if (!open) return;

    setCountryId("");
    setStateId("");
    setCityId("");
    setAddressLine1("");
    setAddressLine2("");
    setPincode("");
    setIsPrimary(true);
  }, [open]);

  useEffect(() => {
    if (!open || countryId || countries.length === 0) return;

    const defaultCountry =
      countries.find((country) => country.name.toLowerCase() === "india") ??
      countries[0];
    setCountryId(defaultCountry.id);
  }, [open, countryId, countries]);

  const canSave =
    addressLine1.trim().length >= 3 &&
    countryId &&
    stateId &&
    cityId &&
    pincode.trim().length >= 4;

  const handleSave = async () => {
    if (!canSave || isSaving) return;

    const country = countries.find((option) => option.id === countryId);
    const state = states.find((option) => option.id === stateId);
    const city = cities.find((option) => option.id === cityId);
    if (!country || !state || !city) return;

    setIsSaving(true);
    try {
      await onSave({
        addressLine1: addressLine1.trim(),
        addressLine2: addressLine2.trim(),
        countryId,
        country: country.name,
        stateId,
        state: state.name,
        cityId,
        city: city.name,
        pincode: pincode.trim(),
        isPrimary,
      });
      notify.success("Business address saved successfully");
      onOpenChange(false);
    } catch (error: unknown) {
      const responseMessage = (
        error as { response?: { data?: { message?: unknown } } }
      )?.response?.data?.message;
      const message =
        (typeof responseMessage === "string" && responseMessage) ||
        (error instanceof Error && error.message) ||
        "Unable to save the business address. Please try again.";
      notify.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-h-[90vh] max-w-5xl overflow-y-auto rounded-2xl p-0">
        <ModalHeader className="mb-0 flex-row items-center gap-3 border-b border-slate-100 bg-slate-50/60 px-6 py-5 pr-14">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-blue-50 text-blue-500">
              <MapPin className="h-7 w-7" />
            </div>
            <div>
              <ModalTitle className="text-2xl font-bold text-slate-900">
                Registered Address
              </ModalTitle>
              <ModalDescription className="mt-1 text-sm text-slate-500">
                Enter the complete legal address of your business
              </ModalDescription>
            </div>
          </div>
        </ModalHeader>

        <ModalBody className="space-y-6 p-6">
          <div className="space-y-5">
            <div className="space-y-2">
              <Label
                htmlFor="invoice-address-line-1"
                className="text-sm font-medium text-slate-700"
              >
                Address Line 1 <span className="text-red-500">*</span>
              </Label>
              <Input
                id="invoice-address-line-1"
                autoComplete="address-line1"
                value={addressLine1}
                onChange={(event) => setAddressLine1(event.target.value)}
                placeholder="Street, building, area"
                className="h-11 rounded-xl border-slate-200"
                minLength={3}
                required
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="invoice-address-line-2"
                className="text-sm font-medium text-slate-700"
              >
                Address Line 2
              </Label>
              <Input
                id="invoice-address-line-2"
                autoComplete="address-line2"
                value={addressLine2}
                onChange={(event) => setAddressLine2(event.target.value)}
                placeholder="Landmark, suite, floor (optional)"
                className="h-11 rounded-xl border-slate-200"
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <div className="mb-5 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Location
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-700">
                  Country <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={countryId}
                  onValueChange={(value) => {
                    setCountryId(value);
                    setStateId("");
                    setCityId("");
                  }}
                >
                  <SelectTrigger className="h-11 rounded-xl border-slate-200">
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((country) => (
                      <SelectItem key={country.id} value={country.id}>
                        {country.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-700">
                  State <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={stateId}
                  disabled={!countryId || loadingStates}
                  onValueChange={(value) => {
                    setStateId(value);
                    setCityId("");
                  }}
                >
                  <SelectTrigger className="h-11 rounded-xl border-slate-200">
                    <SelectValue
                      placeholder={loadingStates ? "Loading..." : "Select state"}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {states.map((state) => (
                      <SelectItem key={state.id} value={state.id}>
                        {state.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-700">
                  City <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={cityId}
                  disabled={!stateId || loadingCities}
                  onValueChange={setCityId}
                >
                  <SelectTrigger className="h-11 rounded-xl border-slate-200">
                    <SelectValue
                      placeholder={loadingCities ? "Loading..." : "Select city"}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((city) => (
                      <SelectItem key={city.id} value={city.id}>
                        {city.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="invoice-address-pincode"
                  className="text-sm font-medium text-slate-700"
                >
                  Pincode <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="invoice-address-pincode"
                  autoComplete="postal-code"
                  value={pincode}
                  onChange={(event) => setPincode(event.target.value)}
                  placeholder="751001"
                  className="h-11 rounded-xl border-slate-200"
                  minLength={4}
                  required
                />
              </div>
            </div>
          </div>

          <label
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition-colors",
              isPrimary
                ? "border-blue-200 bg-blue-50/70"
                : "border-slate-200 bg-slate-50/50 hover:bg-white",
            )}
          >
            <Checkbox
              checked={isPrimary}
              onCheckedChange={(checked) => setIsPrimary(checked === true)}
            />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                Set as primary business address
                {isPrimary ? (
                  <CheckCircle2 className="h-4 w-4 text-blue-500" />
                ) : null}
              </span>
              <span className="mt-1 block text-xs leading-5 text-slate-500">
                Use this location by default on invoices and official documents.
              </span>
            </span>
          </label>

          <div className="flex items-start gap-2 rounded-xl bg-slate-50 px-4 py-3 text-xs leading-5 text-slate-500">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            Branch-specific addresses can be added in the next step.
          </div>
        </ModalBody>

        <ModalFooter className="border-slate-100 px-6 pb-6 pt-5">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!canSave || isSaving}
            onClick={handleSave}
          >
            {isSaving ? "Saving..." : "Save address"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
