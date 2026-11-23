
"use client";

import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import {
  Building2,
  Calendar,
  FileText,
  ImageIcon,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormField } from "@/modules/sales/shared/components/ui/form-field";
import { useBusiness } from "@/modules/sales/shared/hooks/use-business";
import { businessApi } from "@/modules/business/api/business.api";
import type { RootState } from "@/store/store";
import type { InvoiceFormValues } from "../../types/invoice-form.types";
import type { InvoiceType } from "../../types/invoice.types";
import { InvoiceAddressDialog } from "./invoice-address-dialog";

const INVOICE_TYPES: { value: InvoiceType; label: string }[] = [
  { value: "B2B", label: "B2B" },
  { value: "B2C", label: "B2C" },
  { value: "EXPORT", label: "Export" },
  { value: "SEZ", label: "SEZ" },
];

export function InvoiceIssuerFields() {
  const { control, register, setValue } =
    useFormContext<InvoiceFormValues>();
  const { data: businessContext } = useBusiness();
  const tenantId = useSelector(
    (state: RootState) => state.auth.user?.selectedTenantId ?? "",
  );
  const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);

  const trade = useWatch({ control, name: "sellerTradeName" });
  const legal = useWatch({ control, name: "sellerLegalName" });
  const gstin = useWatch({ control, name: "sellerGSTIN" });
  const phone = useWatch({ control, name: "sellerPhone" });
  const email = useWatch({ control, name: "sellerEmail" });
  const a1 = useWatch({ control, name: "sellerAddressLine1" });
  const a2 = useWatch({ control, name: "sellerAddressLine2" });
  const city = useWatch({ control, name: "sellerCity" });
  const state = useWatch({ control, name: "sellerState" });
  const pincode = useWatch({ control, name: "sellerPincode" });
  const country = useWatch({ control, name: "sellerCountry" });
  const logo = useWatch({ control, name: "businessLogo" });

  const invoiceType =
    (useWatch({ control, name: "invoiceType" }) as InvoiceType) || "B2B";

  const address = [a1, a2, city, state, pincode, country]
    .filter(Boolean)
    .join(", ");
  const hasAddressDetails = [a1, a2, city, state, pincode].some((value) =>
    Boolean(value?.trim()),
  );

  return (
    <div className="space-y-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        From (your business)
      </p>

      {/* Logo (display only) + business card */}
      <div className="flex flex-row items-start gap-3">
        {/* Logo - SHOW ONLY */}
        <div className="order-2 ml-auto flex shrink-0 flex-col items-center gap-1.5">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={String(logo)}
                alt="Logo"
                className="h-full w-full object-contain p-1"
              />
            ) : (
              <ImageIcon className="h-6 w-6 text-slate-300" />
            )}
          </div>
        </div>

        {/* Business card */}
        <div className="order-1 min-w-0 flex-1 space-y-2 rounded-lg border border-slate-200 bg-slate-50/80 p-3 text-sm">
          <div className="flex items-start gap-2">
            <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
            <div className="min-w-0">
              <p className="font-medium text-slate-900">
                {trade || legal || "—"}
              </p>
              {businessContext?.business?.branchName ? (
                <p className="text-xs text-slate-500">
                  {businessContext.business.branchName}
                </p>
              ) : null}
              {legal && legal !== trade ? (
                <p className="text-xs text-slate-500">{legal}</p>
              ) : null}
            </div>
          </div>
          {gstin ? (
            <p className="flex items-center gap-2 text-xs text-slate-600">
              <FileText className="h-3.5 w-3.5 shrink-0" /> GSTIN: {gstin}
            </p>
          ) : null}
          {phone ? (
            <p className="flex items-center gap-2 text-xs text-slate-600">
              <Phone className="h-3.5 w-3.5 shrink-0" /> {phone}
            </p>
          ) : null}
          {email ? (
            <p className="flex items-center gap-2 text-xs text-slate-600">
              <Mail className="h-3.5 w-3.5 shrink-0" /> {email}
            </p>
          ) : null}
          <div className="flex items-start justify-between gap-3">
            <p className="flex min-w-0 items-start gap-2 text-xs text-slate-600">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {hasAddressDetails ? address : null}
            </p>
            {!hasAddressDetails ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-auto shrink-0 px-0 py-0 text-xs font-medium text-blue-600 hover:bg-transparent hover:text-blue-700"
                onClick={() => setIsAddressDialogOpen(true)}
              >
                + Add address
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      {isAddressDialogOpen ? (
        <InvoiceAddressDialog
          open
          onOpenChange={setIsAddressDialogOpen}
          onSave={async (newAddress) => {
            if (!tenantId) {
              throw new Error("Select a business before adding its address.");
            }

            await businessApi.createAddress(tenantId, {
              addressLine1: newAddress.addressLine1,
              addressLine2: newAddress.addressLine2 || undefined,
              pincode: newAddress.pincode,
              countryId: newAddress.countryId,
              stateId: newAddress.stateId,
              cityId: newAddress.cityId,
              countryName: newAddress.country,
              stateName: newAddress.state,
              cityName: newAddress.city,
              isPrimary: newAddress.isPrimary,
            });

            setValue("sellerAddressLine1", newAddress.addressLine1, {
              shouldDirty: true,
              shouldValidate: true,
            });
            setValue("sellerAddressLine2", newAddress.addressLine2, {
              shouldDirty: true,
              shouldValidate: true,
            });
            setValue("sellerCity", newAddress.city, {
              shouldDirty: true,
              shouldValidate: true,
            });
            setValue("sellerState", newAddress.state, {
              shouldDirty: true,
              shouldValidate: true,
            });
            setValue("sellerPincode", newAddress.pincode, {
              shouldDirty: true,
              shouldValidate: true,
            });
            setValue("sellerCountry", newAddress.country, {
              shouldDirty: true,
              shouldValidate: true,
            });
          }}
        />
      ) : null}

      {/* Invoice type + Currency */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs text-slate-600">Invoice type</Label>
          <Select
            value={invoiceType}
            onValueChange={(v) => {
              const type = v as InvoiceType;
              setValue("invoiceType", type, { shouldDirty: true });
              setValue("isExport", type === "EXPORT", { shouldDirty: true });
              setValue("isSEZ", type === "SEZ", { shouldDirty: true });
            }}
          >
            <SelectTrigger className="h-9">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              {INVOICE_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-slate-600">Currency</Label>
          <Select value="INR" disabled>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="INR">INR (₹)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Invoice date */}
      <FormField label="Invoice date" required>
        <div className="relative">
          <Calendar className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            type="date"
            className="h-9 pl-8"
            {...register("invoiceDate")}
          />
        </div>
      </FormField>

      {/* Hidden seller fields */}
      {(
        [
          "sellerTradeName",
          "sellerLegalName",
          "sellerGSTIN",
          "sellerPAN",
          "sellerPhone",
          "sellerEmail",
          "sellerAddressLine1",
          "sellerAddressLine2",
          "sellerCity",
          "sellerState",
          "sellerStateCode",
          "sellerPincode",
          "sellerCountry",
          "businessLogo",
          "currency",
        ] as const
      ).map((k) => (
        <input key={k} type="hidden" {...register(k)} />
      ))}
    </div>
  );
}