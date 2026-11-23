"use client";

import { Label } from "@/components/ui/label";

export interface RFQVendor {
  id: string;
  name: string;
  email: string | null;
}

interface VendorSelectionSectionProps {
  vendors: RFQVendor[];
  selectedIds: string[];
  onToggle: (vendorId: string) => void;
  isLoading: boolean;
  isError: boolean;
  disabled?: boolean;
}

export default function VendorSelectionSection({
  vendors,
  selectedIds,
  onToggle,
  isLoading,
  isError,
  disabled,
}: VendorSelectionSectionProps) {
  return (
    <section className="space-y-4 rounded-lg border bg-white p-5">
      <h2 className="text-lg font-semibold">Vendor selection</h2>

      <p className="text-sm text-muted">
        Select one or more vendors to invite for quotation.
      </p>

      {isLoading ? (
        <p className="text-sm text-muted">Loading vendors...</p>
      ) : isError ? (
        <p className="text-sm text-red-600">
          Unable to load vendors. Check the vendor API.
        </p>
      ) : vendors.length === 0 ? (
        <p className="text-sm text-muted">No vendors found.</p>
      ) : (
        <div className="max-h-72 space-y-2 overflow-y-auto rounded-md border p-3">
          {vendors.map((vendor) => (
            <Label
              key={vendor.id}
              className="mb-0 flex cursor-pointer items-start gap-3 rounded-md p-2 font-normal hover:bg-muted/30"
            >
              <input
                type="checkbox"
                checked={selectedIds.includes(vendor.id)}
                onChange={() => onToggle(vendor.id)}
                disabled={disabled}
                className="mt-1"
              />

              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{vendor.name}</span>
                <span className="block text-sm text-muted">
                  {vendor.email || "No email provided"}
                </span>
              </span>
            </Label>
          ))}
        </div>
      )}

      <p className="text-sm text-muted">
        Selected vendors: {selectedIds.length}
      </p>
    </section>
  );
}