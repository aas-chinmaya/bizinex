"use client";

import { useEffect, useMemo, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormField } from "@/modules/sales/shared/components/ui/form-field";
import { SalesSectionCard } from "@/modules/sales/shared/components/ui/sales-table";
import CustomerSearchSelect, {
  type SelectedCustomer,
} from "@/modules/sales/shared/components/customer-search-select";
import { getStateOptions } from "@/modules/sales/shared/utils/state-code";
import { useBusinessDetails } from "@/modules/sales/shared/hooks/use-business-details";
import {
  getCountryOptions,
  DEFAULT_COUNTRY,
} from "../../utils/country-list";
import {
  activeBranches,
  branchLabel,
  branchLogoUrl,
  findBranchByCode,
  isCurrentBranch,
  isMainBranch,
  mapBranchToDestinationFields,
  mapBranchToSourceFields,
  normalizeBusinessDetailsByUser,
  pickDefaultBranchCode,
  type BusinessDetailsByUser,
} from "../../utils/branch-source";
import type { DeliveryChallanFormValues } from "../../types/delivery-challan-form.types";

const STATES = getStateOptions();
const COUNTRIES = getCountryOptions();

const DEST_LOCATION_TYPES = [
  { value: "CUSTOMER", label: "Customer" },
  { value: "BRANCH", label: "Branch (stock transfer)" },
  { value: "JOB_WORK", label: "Job work" },
  { value: "REPAIR_CENTER", label: "Repair center" },
  { value: "FAIR", label: "Fair" },
  { value: "EXHIBITION", label: "Exhibition" },
  { value: "OTHER", label: "Other" },
] as const;

const CHALLAN_TYPES = [
  { value: "OUTWARD", label: "Outward" },
  { value: "TRANSFER", label: "Transfer" },
  { value: "JOB_WORK", label: "Job work" },
  { value: "OTHER", label: "Other" },
] as const;

const DELIVERY_REASONS = [
  { value: "STOCK_TRANSFER", label: "Stock transfer" },
  { value: "DELIVERY", label: "Delivery" },
  { value: "JOB_WORK", label: "Job work" },
  { value: "REPAIR", label: "Repair" },
  { value: "DEMO", label: "Demo" },
  { value: "EXHIBITION", label: "Exhibition" },
  { value: "FAIR", label: "Fair" },
  { value: "OTHER", label: "Other" },
] as const;

const TRANSPORT_MODES = [
  { value: "ROAD", label: "Road" },
  { value: "RAIL", label: "Rail" },
  { value: "AIR", label: "Air" },
  { value: "SHIP", label: "Ship" },
  { value: "HAND_DELIVERY", label: "Hand delivery" },
  { value: "OTHER", label: "Other" },
] as const;

function addrLine(parts: (string | null | undefined)[]) {
  return parts.filter((p) => p && String(p).trim()).join(", ") || null;
}

function Badge({
  children,
  tone = "slate",
}: {
  children: React.ReactNode;
  tone?: "slate" | "primary" | "emerald";
}) {
  const cls =
    tone === "primary"
      ? "bg-primary/10 text-primary ring-primary/30"
      : tone === "emerald"
        ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
        : "bg-slate-100 text-slate-600 ring-slate-200";
  return (
    <span
      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset ${cls}`}
    >
      {children}
    </span>
  );
}

function MetaCard({
  title,
  logoUrl,
  rows,
  badges,
}: {
  title: string;
  logoUrl?: string | null;
  rows: { label: string; value?: string | null }[];
  badges?: React.ReactNode;
}) {
  const visible = rows.filter((r) => r.value && String(r.value).trim());
  if (!visible.length && !logoUrl) return null;
  return (
    <div className="rounded-md border border-slate-200 bg-slate-50/90 px-3 py-2.5 text-[11px] leading-relaxed text-slate-600">
      <div className="mb-1.5 flex flex-wrap items-center gap-2">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logoUrl}
            alt=""
            className="h-8 w-8 rounded border border-slate-200 object-contain bg-white"
          />
        ) : null}
        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          {title}
        </p>
        {badges}
      </div>
      <div className="space-y-0.5">
        {visible.map((r) => (
          <div key={r.label} className="flex gap-1.5">
            <span className="shrink-0 text-slate-500">{r.label}:</span>
            <span className="font-medium text-slate-800">{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function applyPartial(
  setValue: ReturnType<
    typeof useFormContext<DeliveryChallanFormValues>
  >["setValue"],
  partial: Partial<DeliveryChallanFormValues>,
) {
  (Object.keys(partial) as (keyof DeliveryChallanFormValues)[]).forEach(
    (key) => {
      const v = partial[key];
      if (v === undefined) return;
      setValue(key, v as never, { shouldDirty: true, shouldValidate: true });
    },
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
      {children}
    </p>
  );
}

export function DeliveryChallanHeaderFields() {
  const {
    register,
    setValue,
    control,
    formState: { errors },
  } = useFormContext<DeliveryChallanFormValues>();

  const { businessDetails, loading: businessLoading } = useBusinessDetails();
  const details = useMemo(
    () =>
      normalizeBusinessDetailsByUser(businessDetails) as BusinessDetailsByUser | null,
    [businessDetails],
  );

  const branches = useMemo(() => activeBranches(details), [details]);

  const [sourceCode, setSourceCode] = useState("");
  const [destCode, setDestCode] = useState("");
  const [selectedCustomer, setSelectedCustomer] =
    useState<SelectedCustomer | null>(null);

  const toLocationType = useWatch({ control, name: "toLocationType" });
  const toState = useWatch({ control, name: "toState" });
  const toCountry = useWatch({ control, name: "toCountry" }) || DEFAULT_COUNTRY;
  const challanType = useWatch({ control, name: "challanType" });
  const deliveryReason = useWatch({ control, name: "deliveryReason" });
  const transportMode = useWatch({ control, name: "transportMode" });
  const taxType = useWatch({ control, name: "taxType" });

  useEffect(() => {
    if (!details || sourceCode) return;
    const code = pickDefaultBranchCode(details);
    if (!code) return;
    const branch = findBranchByCode(details, code);
    if (!branch) return;
    setSourceCode(code);
    applyPartial(setValue, mapBranchToSourceFields(branch, details));
  }, [details, sourceCode, setValue]);

  const onSourceBranch = (code: string) => {
    setSourceCode(code);
    const branch = findBranchByCode(details, code);
    if (!branch) return;
    applyPartial(setValue, mapBranchToSourceFields(branch, details));
  };

  const onDestBranch = (code: string) => {
    setDestCode(code);
    const branch = findBranchByCode(details, code);
    if (!branch) return;
    applyPartial(setValue, mapBranchToDestinationFields(branch));
    setValue("challanType", "TRANSFER", { shouldDirty: true });
    setValue("deliveryReason", "STOCK_TRANSFER", { shouldDirty: true });
  };

  const sourceBranch = findBranchByCode(details, sourceCode);
  const logoUrl = branchLogoUrl(sourceBranch);

  const sourceRows = useMemo(() => {
    const b = sourceBranch;
    if (!b && !details) return [];
    return [
      { label: "Code", value: b?.branchCode },
      { label: "Branch", value: b?.branchName },
      {
        label: "Legal",
        value: b?.business?.legalName || details?.legalName,
      },
      {
        label: "GSTIN",
        value: (b?.GSTIN || b?.business?.gstin || "").trim() || null,
      },
      {
        label: "PAN",
        value: (b?.PAN || b?.business?.pan || "").trim() || null,
      },
      { label: "Phone", value: b?.phone },
      {
        label: "Address",
        value: b
          ? addrLine([
              b.addressLine1,
              b.addressLine2,
              b.city,
              b.state,
              b.pincode,
            ])
          : null,
      },
    ];
  }, [sourceBranch, details]);

  const fillCustomer = (c: SelectedCustomer | null) => {
    setSelectedCustomer(c);
    setDestCode("");
    if (!c) {
      setValue("customerId", null, { shouldDirty: true });
      setValue("consigneeName", "", { shouldDirty: true });
      setValue("consigneeCompanyName", "", { shouldDirty: true });
      setValue("consigneeGSTIN", "", { shouldDirty: true });
      setValue("consigneePAN", "", { shouldDirty: true });
      setValue("consigneePhone", "", { shouldDirty: true });
      setValue("consigneeEmail", null, { shouldDirty: true });
      setValue("toLocationName", "", { shouldDirty: true });
      return;
    }

    setValue("customerId", c.id || null, { shouldDirty: true });
    setValue("consigneeName", c.contactPerson || c.name || "", {
      shouldDirty: true,
    });
    setValue("consigneeCompanyName", c.companyName || c.name || "", {
      shouldDirty: true,
    });
    setValue("consigneeGSTIN", c.gstin || "", { shouldDirty: true });
    setValue("consigneePAN", c.pan || "", { shouldDirty: true });
    setValue("consigneePhone", c.mobile || "", { shouldDirty: true });
    setValue("consigneeEmail", c.email || null, { shouldDirty: true });
    setValue("toLocationName", c.name || c.companyName || "", {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue("toLocationType", "CUSTOMER", {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue("challanType", "OUTWARD", { shouldDirty: true });
    setValue("deliveryReason", "DELIVERY", { shouldDirty: true });

    const addr = c.billingAddress || c.shippingAddress || null;
    if (addr) {
      setValue("toAddressLine1", addr.addressLine1 || addr.line1 || "", {
        shouldDirty: true,
      });
      setValue("toAddressLine2", addr.addressLine2 || addr.line2 || "", {
        shouldDirty: true,
      });
      setValue("toCity", addr.city || "", { shouldDirty: true });
      const st = addr.state || "";
      setValue("toState", st, { shouldDirty: true });
      const code =
        addr.stateCode ||
        STATES.find((s) => s.label === st || s.value === st.toLowerCase())
          ?.code ||
        "";
      setValue("toStateCode", code, { shouldDirty: true });
      setValue("toPincode", addr.pincode || "", { shouldDirty: true });
      setValue("toCountry", addr.country || DEFAULT_COUNTRY, {
        shouldDirty: true,
      });
    }
  };

  const onDestType = (v: string) => {
    setValue("toLocationType", v as any, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setSelectedCustomer(null);
    setDestCode("");
    setValue("customerId", null, { shouldDirty: true });

    if (v === "BRANCH") {
      setValue("challanType", "TRANSFER", { shouldDirty: true });
      setValue("deliveryReason", "STOCK_TRANSFER", { shouldDirty: true });
    } else if (v === "CUSTOMER") {
      setValue("challanType", "OUTWARD", { shouldDirty: true });
      setValue("deliveryReason", "DELIVERY", { shouldDirty: true });
    } else if (v === "JOB_WORK") {
      setValue("challanType", "JOB_WORK", { shouldDirty: true });
      setValue("deliveryReason", "JOB_WORK", { shouldDirty: true });
    } else if (v === "REPAIR_CENTER") {
      setValue("deliveryReason", "REPAIR", { shouldDirty: true });
    } else if (v === "FAIR") {
      setValue("deliveryReason", "FAIR", { shouldDirty: true });
    } else if (v === "EXHIBITION") {
      setValue("deliveryReason", "EXHIBITION", { shouldDirty: true });
    }
  };

  const onToState = (label: string) => {
    setValue("toState", label, { shouldDirty: true });
    const found = STATES.find((s) => s.label === label || s.value === label);
    if (found?.code) {
      setValue("toStateCode", found.code, { shouldDirty: true });
    }
  };

  const destType = toLocationType || "CUSTOMER";
  const isDestCustomer = destType === "CUSTOMER";
  const isDestBranch = destType === "BRANCH";
  const isDestOther = !isDestCustomer && !isDestBranch;

  const destBranchOptions = branches.filter(
    (b) =>
      String(b.branchCode || "").trim().toUpperCase() !==
      sourceCode.trim().toUpperCase(),
  );

  const customerAddr = selectedCustomer
    ? addrLine([
        selectedCustomer.billingAddress?.addressLine1 ||
          selectedCustomer.billingAddress?.line1,
        selectedCustomer.billingAddress?.city,
        selectedCustomer.billingAddress?.state,
        selectedCustomer.billingAddress?.pincode,
      ])
    : null;

  return (
    <SalesSectionCard title="Delivery details">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* LEFT: From + To */}
        <div className="space-y-5">
          <div className="space-y-3">
            <SectionLabel>Source branch (from)</SectionLabel>

            <FormField label="Branch" required>
              <Select
                value={sourceCode || undefined}
                onValueChange={onSourceBranch}
                disabled={businessLoading || branches.length === 0}
              >
                <SelectTrigger className="h-9">
                  <SelectValue
                    placeholder={
                      businessLoading
                        ? "Loading branches…"
                        : branches.length
                          ? "Select source branch"
                          : "No branches found"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {branches.map((b) => {
                    const code = String(b.branchCode).trim();
                    const main = isMainBranch(b);
                    const current = isCurrentBranch(b, details);
                    return (
                      <SelectItem key={code || b.id} value={code}>
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span>{branchLabel(b)}</span>
                          {main ? <Badge tone="emerald">Main</Badge> : null}
                          {current ? <Badge tone="primary">Current</Badge> : null}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </FormField>

            <input type="hidden" {...register("fromLocationType")} />
            <input type="hidden" {...register("fromLocationName")} />
            <input type="hidden" {...register("consignerLegalName")} />
            <input type="hidden" {...register("consignerTradeName")} />
            <input type="hidden" {...register("consignerGSTIN")} />
            <input type="hidden" {...register("consignerPAN")} />
            <input type="hidden" {...register("consignerPhone")} />
            <input type="hidden" {...register("consignerEmail")} />
            <input type="hidden" {...register("fromAddressLine1")} />
            <input type="hidden" {...register("fromAddressLine2")} />
            <input type="hidden" {...register("fromCity")} />
            <input type="hidden" {...register("fromState")} />
            <input type="hidden" {...register("fromStateCode")} />
            <input type="hidden" {...register("fromPincode")} />
            <input type="hidden" {...register("fromCountry")} />

            <MetaCard
              title="Source details"
              logoUrl={logoUrl}
              badges={
                sourceBranch ? (
                  <span className="flex gap-1">
                    {isMainBranch(sourceBranch) ? (
                      <Badge tone="emerald">Main</Badge>
                    ) : null}
                    {isCurrentBranch(sourceBranch, details) ? (
                      <Badge tone="primary">Current</Badge>
                    ) : null}
                  </span>
                ) : null
              }
              rows={sourceRows}
            />
            {errors.fromLocationName ? (
              <p className="text-[11px] text-red-500">
                {String(errors.fromLocationName.message)}
              </p>
            ) : null}
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-5">
            <SectionLabel>Destination (to)</SectionLabel>

            <FormField label="Destination type" required>
              <Select value={destType} onValueChange={onDestType}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {DEST_LOCATION_TYPES.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            {isDestCustomer ? (
              <div className="space-y-2">
                <CustomerSearchSelect onSelect={fillCustomer} />
                {errors.toLocationName ? (
                  <p className="text-[11px] text-red-500">
                    {String(
                      errors.toLocationName.message || "Select a customer",
                    )}
                  </p>
                ) : null}
                <input type="hidden" {...register("customerId")} />
                <input type="hidden" {...register("toLocationName")} />
                <input type="hidden" {...register("consigneeName")} />
                <input type="hidden" {...register("consigneeCompanyName")} />
                <input type="hidden" {...register("consigneeGSTIN")} />
                <input type="hidden" {...register("consigneePAN")} />
                <input type="hidden" {...register("consigneePhone")} />
                <input type="hidden" {...register("consigneeEmail")} />
                <input type="hidden" {...register("toAddressLine1")} />
                <input type="hidden" {...register("toAddressLine2")} />
                <input type="hidden" {...register("toCity")} />
                <input type="hidden" {...register("toState")} />
                <input type="hidden" {...register("toStateCode")} />
                <input type="hidden" {...register("toPincode")} />
                <input type="hidden" {...register("toCountry")} />

                {selectedCustomer ? (
                  <MetaCard
                    title="Consignee"
                    rows={[
                      {
                        label: "Name",
                        value:
                          selectedCustomer.name || selectedCustomer.companyName,
                      },
                      {
                        label: "Company",
                        value:
                          selectedCustomer.companyName &&
                          selectedCustomer.companyName !== selectedCustomer.name
                            ? selectedCustomer.companyName
                            : null,
                      },
                      { label: "Phone", value: selectedCustomer.mobile },
                      { label: "GSTIN", value: selectedCustomer.gstin },
                      { label: "Address", value: customerAddr },
                    ]}
                  />
                ) : null}
              </div>
            ) : null}

            {isDestBranch ? (
              <div className="space-y-2">
                <FormField label="Destination branch" required>
                  <Select
                    value={destCode || undefined}
                    onValueChange={onDestBranch}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="Select destination branch" />
                    </SelectTrigger>
                    <SelectContent>
                      {destBranchOptions.map((b) => {
                        const code = String(b.branchCode).trim();
                        return (
                          <SelectItem key={code || b.id} value={code}>
                            <span className="flex flex-wrap items-center gap-1.5">
                              <span>{branchLabel(b)}</span>
                              {isMainBranch(b) ? (
                                <Badge tone="emerald">Main</Badge>
                              ) : null}
                              {isCurrentBranch(b, details) ? (
                                <Badge tone="primary">Current</Badge>
                              ) : null}
                            </span>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </FormField>
                <input type="hidden" {...register("toLocationName")} />
                <input type="hidden" {...register("consigneeName")} />
                <input type="hidden" {...register("toAddressLine1")} />
                <input type="hidden" {...register("toCity")} />
                <input type="hidden" {...register("toState")} />
                <input type="hidden" {...register("toStateCode")} />
                <input type="hidden" {...register("toPincode")} />
                <input type="hidden" {...register("toCountry")} />
                {destCode ? (
                  <MetaCard
                    title="Destination branch"
                    rows={(() => {
                      const b = findBranchByCode(details, destCode);
                      if (!b) return [];
                      return [
                        { label: "Code", value: b.branchCode },
                        { label: "Branch", value: b.branchName },
                        { label: "GSTIN", value: b.GSTIN },
                        { label: "Phone", value: b.phone },
                        {
                          label: "Address",
                          value: addrLine([
                            b.addressLine1,
                            b.city,
                            b.state,
                            b.pincode,
                          ]),
                        },
                      ];
                    })()}
                    badges={(() => {
                      const b = findBranchByCode(details, destCode);
                      if (!b) return null;
                      return (
                        <span className="flex gap-1">
                          {isMainBranch(b) ? (
                            <Badge tone="emerald">Main</Badge>
                          ) : null}
                          {isCurrentBranch(b, details) ? (
                            <Badge tone="primary">Current</Badge>
                          ) : null}
                        </span>
                      );
                    })()}
                  />
                ) : null}
              </div>
            ) : null}

            {isDestOther ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField
                  label="Location name"
                  required
                  error={errors.toLocationName?.message}
                  className="sm:col-span-2"
                >
                  <Input
                    {...register("toLocationName")}
                    className="h-9"
                    maxLength={200}
                    placeholder="Site / venue / party name"
                  />
                </FormField>
                <FormField label="Contact">
                  <Input
                    {...register("consigneeName")}
                    className="h-9"
                    maxLength={200}
                  />
                </FormField>
                <FormField label="Phone">
                  <Input
                    {...register("consigneePhone")}
                    className="h-9"
                    maxLength={15}
                    inputMode="tel"
                  />
                </FormField>
                <FormField label="Address line 1" className="sm:col-span-2">
                  <Input
                    {...register("toAddressLine1")}
                    className="h-9"
                    maxLength={300}
                    placeholder="Building, street"
                  />
                </FormField>
                <FormField label="Address line 2" className="sm:col-span-2">
                  <Input
                    {...register("toAddressLine2")}
                    className="h-9"
                    maxLength={300}
                    placeholder="Area, landmark (optional)"
                  />
                </FormField>
                <FormField label="City">
                  <Input
                    {...register("toCity")}
                    className="h-9"
                    maxLength={100}
                  />
                </FormField>
                <FormField label="State">
                  <Select
                    value={toState || undefined}
                    onValueChange={onToState}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATES.map((s) => (
                        <SelectItem key={s.value} value={s.label}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
                <FormField label="State code">
                  <Input
                    {...register("toStateCode")}
                    className="h-9 bg-slate-50"
                    readOnly
                  />
                </FormField>
                <FormField
                  label="Pincode"
                  error={errors.toPincode?.message as string | undefined}
                >
                  <Input
                    {...register("toPincode")}
                    className="h-9"
                    maxLength={6}
                    inputMode="numeric"
                    placeholder="6 digits"
                  />
                </FormField>
                <FormField label="Country" className="sm:col-span-2">
                  <Select
                    value={toCountry}
                    onValueChange={(v) =>
                      setValue("toCountry", v, { shouldDirty: true })
                    }
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COUNTRIES.map((c) => (
                        <SelectItem key={c.code} value={c.name}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
              </div>
            ) : null}
          </div>
        </div>

        {/* RIGHT: Document + Transport */}
        <div className="space-y-5 border-t border-slate-100 pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            <div className="space-y-3">
              <SectionLabel>Document</SectionLabel>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField
                  label="Challan date"
                  required
                  error={errors.challanDate?.message}
                >
                  <Input
                    type="date"
                    {...register("challanDate")}
                    className="h-9"
                  />
                </FormField>
                <FormField label="Financial year">
                  <Input
                    {...register("financialYear")}
                    readOnly
                    className="h-9 bg-slate-50"
                  />
                </FormField>
                <FormField label="Challan type" required>
                  <Select
                    value={challanType || "OUTWARD"}
                    onValueChange={(v) =>
                      setValue("challanType", v as any, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CHALLAN_TYPES.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
                <FormField label="Delivery reason" required>
                  <Select
                    value={deliveryReason || "DELIVERY"}
                    onValueChange={(v) =>
                      setValue("deliveryReason", v as any, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DELIVERY_REASONS.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
                <FormField label="Expected delivery">
                  <Input
                    type="date"
                    {...register("expectedDeliveryDate")}
                    className="h-9"
                  />
                </FormField>
                <FormField label="Tax type">
                  <Input
                    value={
                      taxType === "INTER_STATE"
                        ? "Inter-state (IGST)"
                        : taxType === "INTRA_UT"
                          ? "Intra-UT (CGST + UTGST)"
                          : "Intra-state (CGST + SGST)"
                    }
                    readOnly
                    className="h-9 bg-slate-50"
                  />
                </FormField>
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-100 pt-5">
              <SectionLabel>Transport</SectionLabel>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField label="Transporter">
                  <Input
                    {...register("transporterName")}
                    className="h-9"
                    maxLength={200}
                  />
                </FormField>
                <FormField label="Vehicle no.">
                  <Input
                    {...register("vehicleNumber")}
                    className="h-9"
                    maxLength={20}
                  />
                </FormField>
                <FormField label="Mode">
                  <Select
                    value={transportMode || undefined}
                    onValueChange={(v) =>
                      setValue("transportMode", (v || "") as any, {
                        shouldDirty: true,
                      })
                    }
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {TRANSPORT_MODES.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
                <FormField label="LR number">
                  <Input
                    {...register("lrNumber")}
                    className="h-9"
                    maxLength={50}
                  />
                </FormField>
                <FormField label="e-Way bill" className="sm:col-span-2">
                  <Input
                    {...register("eWayBillNumber")}
                    className="h-9"
                    maxLength={30}
                  />
                </FormField>
              </div>
            </div>
        </div>
      </div>
    </SalesSectionCard>
  );
}
