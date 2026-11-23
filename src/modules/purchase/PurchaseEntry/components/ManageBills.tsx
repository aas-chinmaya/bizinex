"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Download,
  FileText,
  LoaderCircle,
  RotateCcw,
  Search,
} from "lucide-react";
import type { BusinessApiRecord } from "@/modules/business/types";
import { selectBusinessRecords } from "@/modules/business/store/businessSlice";
import type { AuthUser } from "@/modules/auth/store/authSlice";
import { vendorApi } from "@/modules/vendor/api/vendor.api";
import { useAppSelector } from "@/store/hooks";
import { usePurchaseLookups } from "../hooks/usePurchaseLookups";
import { usePurchase } from "../hooks/usePurchase";
import { getErrorMessage } from "../services/purchase.service";
import {
  downloadPurchaseBillPdf,
  formatPurchaseBillMoney,
  formatPurchaseBillQuantity,
  purchaseBillItemTax,
  type PurchaseBillCustomization,
  type PurchaseBillDocument,
  type PurchaseBillParty,
} from "../services/purchaseBillPdf.service";
import type { ApiValue, PurchaseEntry } from "../types/purchase.types";
import { formatDate, formatMoney } from "../utils/format";
import { ui } from "../utils/ui";

type DataRecord = Record<string, unknown>;

interface EditableBillCustomization extends PurchaseBillCustomization {
  buyer: PurchaseBillParty;
  supplier: PurchaseBillParty;
}

interface VendorRequestState {
  vendorId: string;
  vendor: DataRecord | null;
  error: string | null;
}

const asRecord = (value: unknown): DataRecord | null => {
  if (typeof value === "string") {
    try {
      return asRecord(JSON.parse(value));
    } catch {
      return null;
    }
  }
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as DataRecord)
    : null;
};

const text = (...values: unknown[]) => {
  for (const value of values) {
    if (typeof value === "string" || typeof value === "number") {
      const result = String(value).trim();
      if (result) return result;
    }
  }
  return "";
};

const cleanAddressLines = (values: unknown[]) =>
  values
    .map((value) => text(value))
    .filter(
      (value) =>
        Boolean(value) &&
        !/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(value) &&
        !/^[0-9a-f]{24}$/i.test(value),
    );

const resolveVendorRecord = (response: unknown) => {
  let value: unknown = response;
  for (let depth = 0; depth < 4; depth += 1) {
    const record = asRecord(value);
    if (!record) return null;
    if (
      record.vendorName ||
      record.displayName ||
      record.legalName ||
      record.contact ||
      record.tax
    ) {
      return record;
    }
    value = record.data ?? record.vendor;
  }
  return asRecord(value);
};

const resolveBusinessParty = (
  business: BusinessApiRecord | null,
  fallbackName: string,
): PurchaseBillParty => {
  const addressRows = Array.isArray(business?.addresses) ? business.addresses : [];
  const address = addressRows.find((row) => row.isPrimary) ?? addressRows[0];
  return {
    name:
      text(
        business?.displayName,
        business?.legalName,
        business?.tradeName,
        fallbackName,
      ) || "Business",
    address: cleanAddressLines([
      address?.addressLine1,
      address?.addressLine2,
      [address?.city ?? business?.city, address?.state ?? business?.state, address?.pincode ?? business?.pincode]
        .filter(Boolean)
        .join(", "),
      address?.country ?? business?.country,
    ]),
    email: text(business?.email) || undefined,
    phone: text(business?.phone) || undefined,
    gstin: text(business?.gstin) || undefined,
    pan: text(business?.pan) || undefined,
  };
};

const resolveSupplierParty = (
  vendor: DataRecord | null,
  fallbackName: string,
): PurchaseBillParty => {
  const address =
    asRecord(vendor?.address) ??
    asRecord(Array.isArray(vendor?.addresses) ? vendor.addresses[0] : null) ??
    asRecord(vendor?.shippingAddress);
  const contact = asRecord(vendor?.contact);
  const tax = asRecord(vendor?.tax);
  return {
    name:
      text(vendor?.displayName, vendor?.vendorName, vendor?.legalName, fallbackName) ||
      "Supplier",
    address: cleanAddressLines([
      address?.billingAddressLine1 ?? address?.addressLine1 ?? address?.shippingAddressLine1,
      address?.billingAddressLine2 ?? address?.addressLine2 ?? address?.shippingAddressLine2,
      [
        address?.billingCity ?? address?.city ?? address?.shippingCity,
        address?.billingState ?? address?.state ?? address?.shippingState,
        address?.billingPincode ?? address?.pincode ?? address?.shippingPincode,
      ]
        .filter(Boolean)
        .join(", "),
      address?.billingCountry ?? address?.country ?? address?.shippingCountry,
    ]),
    email: text(contact?.email, contact?.vendorEmail, vendor?.vendorEmail) || undefined,
    phone: text(contact?.vendorPhone, contact?.mobile, vendor?.vendorPhone, vendor?.phone) || undefined,
    gstin: text(tax?.gstin, vendor?.gstin) || undefined,
    pan: text(tax?.pan, vendor?.pan) || undefined,
  };
};

const resolveOwnerDetails = (
  business: BusinessApiRecord | null,
  owner: AuthUser | null,
) => {
  const businessRecord = business as DataRecord | null;
  const ownerRecord =
    asRecord(businessRecord?.owner) ??
    asRecord(businessRecord?.businessOwner) ??
    asRecord(businessRecord?.ownerDetails);
  return {
    name:
      text(
        businessRecord?.ownerName,
        businessRecord?.ownerFullName,
        ownerRecord?.fullName,
        ownerRecord?.name,
        owner?.fullName,
        owner?.name,
      ) || "",
    email: text(businessRecord?.ownerEmail, ownerRecord?.email, owner?.email),
    phone: text(businessRecord?.ownerPhone, ownerRecord?.phone, owner?.contact),
  };
};

const defaultCustomization = (
  buyer: PurchaseBillParty,
  supplier: PurchaseBillParty,
  owner: ReturnType<typeof resolveOwnerDetails>,
): EditableBillCustomization => ({
  title: "PURCHASE BILL",
  accentColor: "#2563eb",
  showOwner: true,
  showSku: true,
  showUnit: true,
  showDiscount: true,
  showTax: true,
  showTotals: true,
  showBuyerTaxIds: true,
  showSupplierTaxIds: true,
  note: "",
  ownerName: owner.name,
  ownerEmail: owner.email,
  ownerPhone: owner.phone,
  buyer,
  supplier,
});

const resolveProductLine = (
  entry: PurchaseEntry,
  lookups: ReturnType<typeof usePurchaseLookups>,
) =>
  entry.items.map((item, index) => {
    const product =
      lookups.lookupLabel(lookups.products, item.productId) ||
      `Purchase item ${index + 1}`;
    const brand = lookups.lookupLabel(lookups.brands, item.brand);
    const variantType = lookups.lookupLabel(lookups.variantTypes, item.variantType);
    const variantValue = lookups.lookupLabel(lookups.variantValues, item.variantValue);
    const details = [brand, variantType && variantValue ? `${variantType}: ${variantValue}` : variantValue]
      .filter(Boolean)
      .join(" · ");
    const taxAmount = purchaseBillItemTax(item);
    return {
      description: [product, details].filter(Boolean).join("\n"),
      sku: text(item.sku),
      quantity: formatPurchaseBillQuantity(
        item.receivedQuantity ?? item.acceptedQuantity ?? item.orderedQuantity,
      ),
      unit: lookups.lookupLabel(lookups.units, item.unitId) ?? "—",
      rate: formatMoney(item.purchaseRate),
      discount: formatMoney(item.discountAmount),
      tax: formatPurchaseBillMoney(taxAmount),
      amount: formatMoney(item.lineTotal),
    };
  });

interface PurchaseBillEditorProps {
  entry: PurchaseEntry;
  buyer: PurchaseBillParty;
  supplier: PurchaseBillParty;
  owner: ReturnType<typeof resolveOwnerDetails>;
  lookups: ReturnType<typeof usePurchaseLookups>;
}

function PurchaseBillEditor({
  entry,
  buyer,
  supplier,
  owner,
  lookups,
}: PurchaseBillEditorProps) {
  const defaults = useMemo(
    () => defaultCustomization(buyer, supplier, owner),
    [buyer, owner, supplier],
  );
  const [customization, setCustomization] = useState(defaults);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const lines = useMemo(() => resolveProductLine(entry, lookups), [entry, lookups]);
  const updateParty = (
    partyKey: "buyer" | "supplier",
    field: keyof PurchaseBillParty,
    value: string,
  ) => {
    setCustomization((current) => ({
      ...current,
      [partyKey]: {
        ...current[partyKey],
        [field]: field === "address" ? value.split("\n").filter(Boolean) : value,
      },
    }));
  };
  const updateField = <K extends keyof PurchaseBillCustomization>(
    key: K,
    value: PurchaseBillCustomization[K],
  ) => setCustomization((current) => ({ ...current, [key]: value }));

  const document: PurchaseBillDocument = {
    entry,
    buyer: customization.buyer,
    supplier: customization.supplier,
    ownerName: customization.ownerName,
    ownerEmail: customization.ownerEmail,
    ownerPhone: customization.ownerPhone,
    lines,
    customization,
  };

  const handleDownload = () => {
    setDownloadError(null);
    try {
      downloadPurchaseBillPdf(document);
    } catch (error) {
      setDownloadError(
        error instanceof Error ? error.message : "The purchase bill PDF could not be created.",
      );
    }
  };

  const resetCustomization = () => {
    setCustomization(defaults);
  };

  const toggleFields: {
    key: keyof Pick<
      PurchaseBillCustomization,
      | "showOwner"
      | "showSku"
      | "showUnit"
      | "showDiscount"
      | "showTax"
      | "showTotals"
      | "showBuyerTaxIds"
      | "showSupplierTaxIds"
    >;
    label: string;
  }[] = [
    { key: "showOwner", label: "Business owner details" },
    { key: "showBuyerTaxIds", label: "Business GSTIN and PAN" },
    { key: "showSupplierTaxIds", label: "Supplier GSTIN and PAN" },
    { key: "showSku", label: "Product SKU" },
    { key: "showUnit", label: "Unit column" },
    { key: "showDiscount", label: "Discount column" },
    { key: "showTax", label: "Tax column" },
    { key: "showTotals", label: "Tax breakdown and payment summary" },
  ];

  return (
    <div className="grid min-w-0 items-start gap-5 md:grid-cols-12">
      <aside className="min-w-0 md:col-span-4">
        <section className={`${ui.card} p-4 sm:p-5`}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-slate-900">Bill settings</h2>
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                <Check className="size-3 text-emerald-600" aria-hidden="true" />
                Auto-saved for this purchase
              </p>
            </div>
            <button type="button" className={ui.btn} onClick={resetCustomization}>
              <span className="inline-flex items-center gap-1.5">
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Reset
              </span>
            </button>
          </div>

          <label className="mb-4 block text-sm font-medium text-slate-700">
            Bill heading
            <input
              className={`${ui.input} mt-1.5`}
              value={customization.title}
              maxLength={60}
              onChange={(event) => updateField("title", event.target.value)}
            />
          </label>
          <label className="mb-5 flex items-center justify-between gap-3 text-sm font-medium text-slate-700">
            Accent color
            <input
              type="color"
              aria-label="Bill accent color"
              className="h-9 w-14 cursor-pointer rounded-md border border-slate-200 bg-white p-1"
              value={customization.accentColor}
              onChange={(event) => updateField("accentColor", event.target.value)}
            />
          </label>

          <details className="border-t border-slate-100 py-3">
            <summary className="cursor-pointer text-sm font-semibold text-slate-800">
              Business / Buyer details
            </summary>
            <PartyFields
              partyKey="buyer"
              party={customization.buyer}
              onChange={updateParty}
            />
          </details>
          <details className="border-t border-slate-100 py-3">
            <summary className="cursor-pointer text-sm font-semibold text-slate-800">
              Supplier / Vendor details
            </summary>
            <PartyFields
              partyKey="supplier"
              party={customization.supplier}
              onChange={updateParty}
            />
          </details>
          <details className="border-t border-slate-100 py-3">
            <summary className="cursor-pointer text-sm font-semibold text-slate-800">
              Business owner details
            </summary>
            <div className="mt-3 space-y-2.5">
              {([
                ["ownerName", "Name"],
                ["ownerEmail", "Email"],
                ["ownerPhone", "Phone"],
              ] as const).map(([key, label]) => (
                <label key={key} className="block text-xs font-medium text-slate-600">
                  {label}
                  <input
                    className={`${ui.input} mt-1 text-sm`}
                    value={customization[key]}
                    onChange={(event) => updateField(key, event.target.value)}
                  />
                </label>
              ))}
            </div>
          </details>
          <details className="border-t border-slate-100 py-3">
            <summary className="cursor-pointer text-sm font-semibold text-slate-800">
              Display options
            </summary>
            <fieldset className="mt-3">
              <legend className="sr-only">Choose which details appear on the bill</legend>
              <div className="space-y-2.5">
                {toggleFields.map(({ key, label }) => (
                  <label key={key} className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      className="size-4 rounded border-slate-300 accent-primary"
                      checked={customization[key]}
                      onChange={(event) => updateField(key, event.target.checked)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
          </details>
          <details className="border-t border-slate-100 py-3">
            <summary className="cursor-pointer text-sm font-semibold text-slate-800">
              Note / payment terms
            </summary>
            <label className="mt-3 block text-xs font-medium text-slate-600">
              Add a note to this bill
              <textarea
                className={`${ui.input} mt-1.5 min-h-20 resize-y text-sm`}
                value={customization.note}
                maxLength={500}
                placeholder="Add a note or payment terms"
                onChange={(event) => updateField("note", event.target.value)}
              />
            </label>
          </details>
        </section>
      </aside>

      <section className="min-w-0 md:col-span-8">
        {downloadError && (
          <p className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
            {downloadError}
          </p>
        )}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-slate-900">Live bill preview</h2>
            <p className="mt-1 text-sm text-slate-500">The downloaded PDF matches this preview.</p>
          </div>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Download className="size-4" aria-hidden="true" />
            Download PDF
          </button>
        </div>

        <article className="mx-auto max-w-[850px] border border-slate-200 bg-white px-5 py-6 shadow-sm sm:px-10 sm:py-9">
          <div
            className="flex flex-wrap items-start justify-between gap-5 border-b-2 pb-5"
            style={{ borderColor: customization.accentColor }}
          >
            <div>
              <p
                className="text-xs font-bold uppercase tracking-[0.18em]"
                style={{ color: customization.accentColor }}
              >
                {customization.title || "PURCHASE BILL"}
              </p>
              <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
                {customization.buyer.name}
              </h3>
              <p className="mt-1 text-sm text-slate-500">Purchase entry bill</p>
            </div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <dt className="text-slate-500">Invoice number</dt>
              <dd className="text-right font-semibold text-slate-900">{entry.invoiceNumber || "—"}</dd>
              <dt className="text-slate-500">Invoice date</dt>
              <dd className="text-right font-medium text-slate-800">{formatDate(entry.invoiceDate as string)}</dd>
              <dt className="text-slate-500">Entry date</dt>
              <dd className="text-right font-medium text-slate-800">{formatDate(entry.entryDate as string)}</dd>
              <dt className="text-slate-500">Reference</dt>
              <dd className="text-right font-medium text-slate-800">{String(entry.referenceNo || "—")}</dd>
            </dl>
          </div>

          <div className="grid gap-4 border-b border-slate-200 py-6 md:grid-cols-2">
            <BillPartyPreview
              title="Business / Buyer"
              party={customization.buyer}
              showTaxIds={customization.showBuyerTaxIds}
              owner={{
                name: customization.ownerName,
                email: customization.ownerEmail,
                phone: customization.ownerPhone,
              }}
              showOwner={customization.showOwner}
            />
            <BillPartyPreview
              title="Supplier / Vendor"
              party={customization.supplier}
              showTaxIds={customization.showSupplierTaxIds}
            />
          </div>

          <section className="py-6">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h4 className="font-bold text-slate-900">Product details</h4>
              <span className="text-sm text-slate-500">{lines.length} item{lines.length === 1 ? "" : "s"}</span>
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full min-w-[560px] border-collapse text-sm">
                <thead className="text-left text-xs uppercase tracking-wide text-white">
                  <tr style={{ backgroundColor: customization.accentColor }}>
                    <th className="px-3 py-3 font-semibold">Product</th>
                    <th className="px-3 py-3 text-right font-semibold">Qty</th>
                    {customization.showUnit && <th className="px-3 py-3 font-semibold">Unit</th>}
                    <th className="px-3 py-3 text-right font-semibold">Rate</th>
                    {customization.showDiscount && <th className="px-3 py-3 text-right font-semibold">Discount</th>}
                    {customization.showTax && <th className="px-3 py-3 text-right font-semibold">Tax</th>}
                    <th className="px-3 py-3 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lines.map((line, index) => (
                    <tr key={`${line.sku}-${index}`} className="align-top">
                      <td className="px-3 py-3">
                        <p className="whitespace-pre-line font-semibold text-slate-900">{line.description}</p>
                        {customization.showSku && line.sku && (
                          <p className="mt-0.5 text-xs text-slate-500">SKU: {line.sku}</p>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-slate-700">{line.quantity}</td>
                      {customization.showUnit && <td className="px-3 py-3 text-slate-700">{line.unit}</td>}
                      <td className="px-3 py-3 text-right tabular-nums text-slate-700">{line.rate}</td>
                      {customization.showDiscount && (
                        <td className="px-3 py-3 text-right tabular-nums text-slate-700">{line.discount}</td>
                      )}
                      {customization.showTax && (
                        <td className="px-3 py-3 text-right tabular-nums text-slate-700">{line.tax}</td>
                      )}
                      <td className="px-3 py-3 text-right font-semibold tabular-nums text-slate-900">{line.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {customization.showTotals && (
            <BillTotals entry={entry} accentColor={customization.accentColor} />
          )}
          {customization.note.trim() && (
            <p className="mt-6 whitespace-pre-wrap border-t border-dashed border-slate-200 pt-4 text-sm text-slate-600">
              {customization.note}
            </p>
          )}
          <p className="mt-8 border-t border-dashed border-slate-200 pt-4 text-center text-xs text-slate-400">
            Generated from the purchase entry in Biznex.
          </p>
        </article>
      </section>
    </div>
  );
}

function PartyFields({
  partyKey,
  party,
  onChange,
}: {
  partyKey: "buyer" | "supplier";
  party: PurchaseBillParty;
  onChange: (
    partyKey: "buyer" | "supplier",
    field: keyof PurchaseBillParty,
    value: string,
  ) => void;
}) {
  const fields: { key: keyof PurchaseBillParty; label: string }[] = [
    { key: "name", label: "Name" },
    { key: "address", label: "Address (one line per row)" },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    { key: "gstin", label: "GSTIN" },
    { key: "pan", label: "PAN" },
  ];
  return (
    <div className="space-y-2.5">
      {fields.map(({ key, label }) => (
        <label key={key} className="block text-xs font-medium text-slate-600">
          {label}
          {key === "address" ? (
            <textarea
              className={`${ui.input} mt-1 min-h-16 resize-y text-sm`}
              value={party.address.join("\n")}
              onChange={(event) => onChange(partyKey, key, event.target.value)}
            />
          ) : (
            <input
              className={`${ui.input} mt-1 text-sm`}
              value={String(party[key] ?? "")}
              onChange={(event) => onChange(partyKey, key, event.target.value)}
            />
          )}
        </label>
      ))}
    </div>
  );
}

function BillPartyPreview({
  title,
  party,
  showTaxIds,
  owner,
  showOwner = false,
}: {
  title: string;
  party: PurchaseBillParty;
  showTaxIds: boolean;
  owner?: ReturnType<typeof resolveOwnerDetails>;
  showOwner?: boolean;
}) {
  const details = [
    ...party.address,
    party.email ? `Email: ${party.email}` : "",
    party.phone ? `Phone: ${party.phone}` : "",
    showTaxIds && party.gstin ? `GSTIN: ${party.gstin}` : "",
    showTaxIds && party.pan ? `PAN: ${party.pan}` : "",
  ].filter(Boolean);
  return (
    <section className="rounded-xl border border-slate-200 p-4">
      <h4 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-slate-500">{title}</h4>
      <p className="font-bold text-slate-900">{party.name || "—"}</p>
      <div className="mt-2 space-y-1 text-sm leading-5 text-slate-600">
        {details.length ? (
          details.map((line, index) => <p key={`${index}-${line}`}>{line}</p>)
        ) : (
          <p className="text-slate-400">Add address and contact information in the bill settings.</p>
        )}
        {showOwner && owner?.name && <p><span className="font-medium text-slate-700">Owner:</span> {owner.name}</p>}
        {showOwner && owner?.email && <p><span className="font-medium text-slate-700">Owner email:</span> {owner.email}</p>}
        {showOwner && owner?.phone && <p><span className="font-medium text-slate-700">Owner phone:</span> {owner.phone}</p>}
      </div>
    </section>
  );
}

function BillTotals({
  entry,
  accentColor,
}: {
  entry: PurchaseEntry;
  accentColor: string;
}) {
  const totals: [string, ApiValue | undefined][] = [
    ["Subtotal", entry.subtotal],
    ["Discount", entry.discount],
    ["Taxable amount", entry.taxableAmount],
    ["CGST", entry.cgst],
    ["SGST", entry.sgst],
    ["IGST", entry.igst],
    ["Cess", entry.cess],
    ["Round off", entry.roundOff],
  ];
  return (
    <div className="flex justify-end border-t border-slate-200 pt-5">
      <div className="w-full max-w-sm space-y-2">
        {totals.map(([label, amount]) => (
          <div key={label} className="flex justify-between gap-4 text-sm">
            <span className="text-slate-500">{label}</span>
            <span className="text-right font-medium tabular-nums text-slate-800">{formatMoney(amount)}</span>
          </div>
        ))}
        <div className="flex justify-between gap-4 border-t border-slate-200 pt-3 text-base font-bold">
          <span className="text-slate-900">Grand total</span>
          <span className="text-right tabular-nums" style={{ color: accentColor }}>{formatMoney(entry.grandTotal)}</span>
        </div>
        <div className="flex justify-between gap-4 text-sm">
          <span className="text-slate-500">Paid</span>
          <span className="text-right tabular-nums text-slate-700">{formatMoney(entry.paidAmount)}</span>
        </div>
        <div className="flex justify-between gap-4 text-sm">
          <span className="text-slate-500">Balance due</span>
          <span className="text-right font-semibold tabular-nums" style={{ color: accentColor }}>
            {formatMoney(entry.balanceAmount)}
          </span>
        </div>
      </div>
    </div>
  );
}

function ManageBillsContent() {
  const { list, loading, error, loadAll } = usePurchase();
  const lookups = usePurchaseLookups();
  const user = useAppSelector((state) => state.auth.user);
  const businesses = useAppSelector(selectBusinessRecords);
  const searchParams = useSearchParams();
  const requestedEntryId = searchParams.get("purchaseEntryId");
  const [selectedId, setSelectedId] = useState("");
  const [query, setQuery] = useState("");
  const [vendorState, setVendorState] = useState<VendorRequestState>({
    vendorId: "",
    vendor: null,
    error: null,
  });

  const selectedTenantId =
    String(user?.selectedTenantId ?? "").trim() ||
    String(user?.tenantId ?? "").trim() ||
    String(businesses[0]?.tenantId ?? "");
  const selectedBranchId = String(user?.selectedBranchId ?? "").trim();
  const contextKey = `${user?.id ?? ""}:${selectedTenantId}:${selectedBranchId}`;
  const selectedBusiness = selectedTenantId
    ? businesses.find(
        (business) => String(business.tenantId ?? business.id ?? "") === selectedTenantId,
      ) ?? null
    : businesses[0] ?? null;

  useEffect(() => {
    void loadAll(contextKey);
  }, [contextKey, loadAll]);

  const filteredEntries = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) return list;
    return list.filter((entry) =>
      [
        entry.invoiceNumber,
        entry.referenceNo,
        lookups.vendorLabel(entry.vendorId),
        lookups.branchLabel(entry.branchId),
      ].some((value) => String(value ?? "").toLocaleLowerCase().includes(normalized)),
    );
  }, [list, lookups, query]);
  const selectedEntry =
    filteredEntries.find((entry) => entry.id === selectedId) ??
    filteredEntries.find((entry) => entry.id === requestedEntryId) ??
    filteredEntries[0] ??
    null;
  const selectedVendorId = String(selectedEntry?.vendorId ?? "").trim();

  useEffect(() => {
    if (!selectedVendorId) return;
    let active = true;
    void vendorApi
      .getById(selectedVendorId)
      .then((response) => {
        const vendor = resolveVendorRecord(response.data);
        if (!vendor) throw new Error("Supplier details were not returned by the API.");
        if (active) setVendorState({ vendorId: selectedVendorId, vendor, error: null });
      })
      .catch((requestError: unknown) => {
        if (active) {
          setVendorState({
            vendorId: selectedVendorId,
            vendor: null,
            error: getErrorMessage(requestError),
          });
        }
      });
    return () => {
      active = false;
    };
  }, [selectedVendorId]);

  const supplierLoading =
    Boolean(selectedVendorId) && vendorState.vendorId !== selectedVendorId;
  const supplier =
    selectedEntry && vendorState.vendorId === selectedVendorId
      ? resolveSupplierParty(
          vendorState.vendor,
          lookups.vendorLabel(selectedEntry.vendorId) ?? "",
        )
      : resolveSupplierParty(
          null,
          selectedEntry ? lookups.vendorLabel(selectedEntry.vendorId) ?? "" : "",
        );
  const buyer = resolveBusinessParty(
    selectedBusiness,
    selectedEntry ? lookups.tenantLabel(selectedEntry.tenantId) ?? "" : "",
  );
  const owner = resolveOwnerDetails(selectedBusiness, user);

  return (
    <div className="mx-auto max-w-[1600px] space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/purchase/purchase-entry"
            className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-primary"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to purchases
          </Link>
          <h1 className={ui.pageTitle}>Manage purchase bills</h1>
          <p className={ui.pageSub}>Choose a purchase, customize the bill, and download a polished PDF.</p>
        </div>
      </header>

      {error && <p className={ui.noticeError} role="alert">{error}</p>}
      <div className="space-y-5">
        <section className={`${ui.card} overflow-hidden`}>
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 p-4">
            <div>
              <h2 className="font-semibold text-slate-900">Purchase entries</h2>
              <p className="mt-1 text-xs text-slate-500">{list.length} entries available</p>
            </div>
            <label className="relative mt-3 block">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                className={`${ui.input} pl-9`}
                type="search"
                placeholder="Search invoice or supplier"
                aria-label="Search purchases for a bill"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
          </div>
          <ul className="grid max-h-52 grid-cols-1 gap-2 overflow-y-auto p-3 sm:grid-cols-2 xl:grid-cols-3">
            {loading && list.length === 0 ? (
              <li className="p-3 text-sm text-slate-500">Loading purchase entries…</li>
            ) : filteredEntries.length === 0 ? (
              <li className="p-3 text-sm text-slate-500">
                {list.length ? "No purchases match your search." : "No purchase entries found."}
              </li>
            ) : (
              filteredEntries.map((entry) => {
                const active = entry.id === selectedEntry?.id;
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      aria-current={active}
                      onClick={() => setSelectedId(entry.id)}
                      className={`h-full w-full rounded-lg border px-3 py-2.5 text-left transition ${
                        active
                          ? "border-primary bg-primary/5 ring-1 ring-primary/15"
                          : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <span className="flex items-start justify-between gap-3">
                        <span className="truncate text-sm font-semibold text-slate-900">
                          {entry.invoiceNumber || "No invoice number"}
                        </span>
                        <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-700">
                          {formatMoney(entry.grandTotal)}
                        </span>
                      </span>
                      <span className="mt-1 block truncate text-xs text-slate-500">
                        {lookups.vendorLabel(entry.vendorId) ?? "Supplier not specified"}
                      </span>
                      <span className="mt-1 block text-xs text-slate-400">
                        {formatDate(entry.invoiceDate as string)}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </section>

        {selectedEntry ? (
          supplierLoading ? (
            <div className={`${ui.card} flex min-h-56 items-center justify-center gap-3 p-8 text-sm text-slate-500`}>
              <LoaderCircle className="size-5 animate-spin text-primary" aria-hidden="true" />
              Loading supplier details…
            </div>
          ) : (
            <div key={selectedEntry.id} className="space-y-4">
              {vendorState.vendorId === selectedVendorId && vendorState.error && (
                <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
                  Supplier details could not be loaded: {vendorState.error} You can still edit the supplier details below.
                </p>
              )}
              <PurchaseBillEditor
                key={`${selectedEntry.id}:${selectedBusiness?.tenantId ?? selectedBusiness?.id ?? ""}:${vendorState.vendorId}`}
                entry={selectedEntry}
                buyer={buyer}
                supplier={supplier}
                owner={owner}
                lookups={lookups}
              />
            </div>
          )
        ) : (
          <div className={`${ui.card} flex min-h-56 flex-col items-center justify-center p-8 text-center`}>
            <FileText className="size-10 text-slate-300" aria-hidden="true" />
            <h2 className="mt-3 font-semibold text-slate-800">Select a purchase entry</h2>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Pick a purchase from the list to prepare and customize its bill.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ManageBills() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-slate-500">
          <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
          Loading bill workspace…
        </div>
      }
    >
      <ManageBillsContent />
    </Suspense>
  );
}
