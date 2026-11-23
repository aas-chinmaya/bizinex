"use client";

import {
  Building2,
  Phone,
  User,
  MapPin,
  Pencil,
  Trash2,
  Eye,
  BadgeIndianRupee,
} from "lucide-react";

import { useState } from "react";

import {
  Button,
  Card,
  Badge,
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
  ModalBody,
  ModalFooter,
  Switch,
} from "@/components/ui";

import { notify } from "@/lib/toast";
import type { Vendor } from "../types";
import { useAppSelector } from "@/store/hooks";

interface VendorCardProps {
  vendor: Vendor;
  onView?: () => void;
  onEdit?: () => void;
  onPurchase?: () => void;
  onPayment?: () => void;
  onToggleStatus?: () => void;
  onDelete?: () => void;
}

const formatCurrency = (amount: number | string | null | undefined) => {
  const numericAmount = Number(amount ?? 0);

  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(Number.isFinite(numericAmount) ? numericAmount : 0);
};

const getReferenceValue = (value: unknown) => {
  if (typeof value === "string" || typeof value === "number") {
    return String(value).trim();
  }
  if (!value || typeof value !== "object") return "";

  const record = value as Record<string, unknown>;
  const reference =
    record.name ??
    record.countryName ??
    record.stateName ??
    record.id ??
    record._id ??
    record.countryId ??
    record.stateId;
  return reference == null ? "" : String(reference).trim();
};

const isIdentifier = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(value);

export default function VendorCard({
  vendor,
  onView,
  onEdit,
  onPurchase,
  onPayment,
  onToggleStatus,
  onDelete,
}: VendorCardProps) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { countries, statesByCountry } = useAppSelector(
    (state) => state.countryState,
  );

  const handleToggleStatus = () => {
    const normalizedStatus = String(vendor.status ?? "")
      .trim()
      .toUpperCase();
    const isActive = normalizedStatus === "ACTIVE";

    onToggleStatus?.();

    if (isActive) {
      notify.error("Status changed to Inactive");
    } else {
      notify.success("Status changed to Active");
    }
  };

  console.log("VendorCard Rendered:", vendor);

  const contactName = vendor.name?.trim() || "-";
  const contactPhone = vendor.mobile?.trim() || vendor.phone?.trim() || "-";
  const countryValue = getReferenceValue(vendor.countryId);
  const stateValue = getReferenceValue(vendor.stateId);
  const country = countries.find(
    (item) => item.id === countryValue || item.name === countryValue,
  );
  const countryId = country?.id ?? "";
  const states = statesByCountry[countryId] ?? [];
  const state = states.find(
    (item) => item.id === stateValue || item.name === stateValue,
  );
  const city = getReferenceValue(vendor.cityId);
  const location = [
    city && !isIdentifier(city) ? city : "",
    state?.name ?? (!isIdentifier(stateValue) ? stateValue : ""),
    country?.name ?? (!isIdentifier(countryValue) ? countryValue : ""),
  ]
    .filter(Boolean)
    .join(", ") || "-";

  const normalizedStatus = String(vendor.status ?? "")
    .trim()
    .toUpperCase();

  const isActiveStatus = normalizedStatus === "ACTIVE";

  const statusLabel =
    normalizedStatus === "ACTIVE"
      ? "Active"
      : normalizedStatus === "INACTIVE"
        ? "Inactive"
        : normalizedStatus === "BLOCKED"
          ? "Blocked"
          : vendor.status || "-";

  const vendorLogoUrl =
    typeof vendor.logoUrl === "string" ? vendor.logoUrl : "";

  const handleDeleteConfirm = () => {
    setIsDeleteOpen(false);
    onDelete?.();
  };

  return (
    <>
      <Card className="rounded-xl border border-slate-200 bg-white">
        <div className="p-4">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              {vendorLogoUrl ? (
                <img
                  src={vendorLogoUrl}
                  alt={`${vendor.vendorName || "Vendor"} logo`}
                  className="h-10 w-10 shrink-0 rounded-lg object-cover ring-1 ring-slate-200"
                />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Building2 size={18} className="text-primary" />
                </div>
              )}

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-sm font-semibold text-slate-800">
                    {vendor.vendorName || "-"}
                  </h2>

                  <Badge
                    className={`rounded-full border-0 px-2 py-0.5 text-[11px] font-medium ${
                      isActiveStatus
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {statusLabel}
                  </Badge>

                  {onToggleStatus && (
                    <Switch
                      checked={isActiveStatus}
                      onCheckedChange={handleToggleStatus}
                      className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-red-500"
                    />
                  )}
                </div>

                <p className="mt-0.5 text-xs text-slate-400">
                  {vendor.vendorCode || "-"}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <p className="text-[10px] text-slate-400">Outstanding</p>
              <p className="text-sm font-semibold text-primary">
                ₹{formatCurrency(vendor.outstanding)}
              </p>
            </div>
          </div>

          {/* Contact Info */}
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <User size={13} className="text-slate-400" />
              {contactName}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Phone size={13} className="text-slate-400" />
              {contactPhone}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={13} className="text-slate-400" />
              {location}
            </span>
          </div>

          {/* Financials */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-slate-50 px-3 py-2.5">
              <p className="text-xs text-slate-400">Total Purchase</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-800">
                ₹{formatCurrency(vendor.totalPurchase)}
              </p>
            </div>
            <div className="rounded-lg bg-primary/5 px-3 py-2.5">
              <p className="text-xs text-primary/80">Credit Limit</p>
              <p className="mt-0.5 text-sm font-semibold text-primary">
                ₹{formatCurrency(vendor.creditLimit)}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                onClick={onView}
                className="h-8 gap-1.5 rounded-lg px-2.5 text-xs"
              >
                <Eye size={13} />
                View
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={onEdit}
                className="h-8 gap-1.5 rounded-lg px-2.5 text-xs"
              >
                <Pencil size={13} />
                Edit
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsDeleteOpen(true)}
                className="h-8 gap-1.5 rounded-lg px-2.5 text-xs text-red-600 hover:bg-red-50"
              >
                <Trash2 size={13} />
                Delete
              </Button>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                size="sm"
                onClick={onPurchase}
                className="h-8 gap-1.5 rounded-lg px-3 text-xs"
              >
                <BadgeIndianRupee size={13} />
                Purchase
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={onPayment}
                className="h-8 rounded-lg px-3 text-xs"
              >
                Payment
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Delete Modal */}
      <Modal open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <ModalContent className="max-w-md">
          <ModalHeader>
            <ModalTitle>Delete vendor?</ModalTitle>
            <ModalDescription>
              This action will permanently remove {vendor.vendorName || "this vendor"}.
            </ModalDescription>
          </ModalHeader>

          <ModalBody>
            <p className="text-sm text-slate-600">
              Are you sure you want to delete this vendor from your records?
            </p>
          </ModalBody>

          <ModalFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="outline"
              onClick={handleDeleteConfirm}
              className="border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
            >
              Delete
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}