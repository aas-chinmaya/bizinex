"use client";

import type { DeliveryChallan } from "../../../types/delivery-challan.types";

function fmt(n?: number | null) {
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n || 0);
}

function formatDate(value?: string | null) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

interface Props {
  challan: DeliveryChallan;
}

export function DeliveryChallanDocument({ challan }: Props) {
  const isInter =
    (challan.fromStateCode || "").trim().toUpperCase() !==
    (challan.toStateCode || "").trim().toUpperCase();

  return (
    <div className="mx-auto max-w-4xl rounded-lg border border-slate-200 bg-white p-6 text-sm shadow-sm print:border-0 print:shadow-none">
      {/* Title */}
      <div className="mb-6 text-center">
        <h2 className="text-lg font-bold uppercase tracking-wide text-slate-900">
          Delivery Challan
        </h2>
        <p className="text-xs text-slate-500">
          {challan.challanType?.replace(/_/g, " ")} ·{" "}
          {challan.deliveryReason?.replace(/_/g, " ")}
        </p>
      </div>

      {/* Meta */}
      <div className="mb-6 grid grid-cols-2 gap-4 border-b border-slate-100 pb-4">
        <div>
          <p className="text-xs text-slate-500">Challan number</p>
          <p className="font-semibold">{challan.challanNumber || "-"}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500">Date</p>
          <p className="font-semibold">{formatDate(challan.challanDate)}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Status</p>
          <p className="font-medium">{challan.status}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500">FY</p>
          <p className="font-medium">{challan.financialYear || "-"}</p>
        </div>
      </div>

      {/* Parties */}
      <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase text-slate-500">
            From
          </p>
          <p className="font-semibold text-slate-900">
            {challan.fromLocationName}
          </p>
          <p className="text-xs text-slate-500">
            {challan.fromLocationType?.replace(/_/g, " ")}
          </p>
          {challan.consignerLegalName && (
            <p className="mt-1">{challan.consignerLegalName}</p>
          )}
          {challan.consignerGSTIN && (
            <p className="text-xs">GSTIN: {challan.consignerGSTIN}</p>
          )}
          <p className="mt-1 text-xs text-slate-600">
            {[challan.fromAddressLine1, challan.fromAddressLine2]
              .filter(Boolean)
              .join(", ")}
          </p>
          <p className="text-xs text-slate-600">
            {[challan.fromCity, challan.fromState, challan.fromPincode]
              .filter(Boolean)
              .join(", ")}
          </p>
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold uppercase text-slate-500">
            To
          </p>
          <p className="font-semibold text-slate-900">
            {challan.toLocationName}
          </p>
          <p className="text-xs text-slate-500">
            {challan.toLocationType?.replace(/_/g, " ")}
          </p>
          {(challan.consigneeName || challan.consigneeCompanyName) && (
            <p className="mt-1">
              {challan.consigneeName || challan.consigneeCompanyName}
            </p>
          )}
          {challan.consigneeGSTIN && (
            <p className="text-xs">GSTIN: {challan.consigneeGSTIN}</p>
          )}
          <p className="mt-1 text-xs text-slate-600">
            {[challan.toAddressLine1, challan.toAddressLine2]
              .filter(Boolean)
              .join(", ")}
          </p>
          <p className="text-xs text-slate-600">
            {[challan.toCity, challan.toState, challan.toPincode]
              .filter(Boolean)
              .join(", ")}
          </p>
        </div>
      </div>

      {/* Transport */}
      {(challan.transporterName ||
        challan.vehicleNumber ||
        challan.eWayBillNumber) && (
        <div className="mb-6 grid grid-cols-2 gap-3 rounded-md bg-slate-50 p-3 text-xs sm:grid-cols-4">
          {challan.transporterName && (
            <div>
              <p className="text-slate-500">Transporter</p>
              <p className="font-medium">{challan.transporterName}</p>
            </div>
          )}
          {challan.vehicleNumber && (
            <div>
              <p className="text-slate-500">Vehicle</p>
              <p className="font-medium">{challan.vehicleNumber}</p>
            </div>
          )}
          {challan.lrNumber && (
            <div>
              <p className="text-slate-500">LR no.</p>
              <p className="font-medium">{challan.lrNumber}</p>
            </div>
          )}
          {challan.eWayBillNumber && (
            <div>
              <p className="text-slate-500">e-Way bill</p>
              <p className="font-medium">{challan.eWayBillNumber}</p>
            </div>
          )}
        </div>
      )}

      {/* Items */}
      <div className="mb-6 overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-2 py-2 font-semibold">#</th>
              <th className="px-2 py-2 font-semibold">Item</th>
              <th className="px-2 py-2 font-semibold">HSN</th>
              <th className="px-2 py-2 text-right font-semibold">Qty</th>
              <th className="px-2 py-2 text-right font-semibold">Rate</th>
              <th className="px-2 py-2 text-right font-semibold">Taxable</th>
              <th className="px-2 py-2 text-right font-semibold">Tax</th>
              <th className="px-2 py-2 text-right font-semibold">Total</th>
            </tr>
          </thead>
          <tbody>
            {(challan.items || []).map((it, idx) => {
              const tax =
                (it.cgstAmount || 0) +
                (it.sgstAmount || 0) +
                (it.igstAmount || 0) +
                (it.cessAmount || 0);
              return (
                <tr key={it.id || idx} className="border-b border-slate-100">
                  <td className="px-2 py-2">{idx + 1}</td>
                  <td className="px-2 py-2">
                    <div className="font-medium">{it.itemName}</div>
                    {it.itemCode && (
                      <div className="text-slate-500">{it.itemCode}</div>
                    )}
                    {(it.batchNumber || it.serialNumber) && (
                      <div className="text-slate-400">
                        {[it.batchNumber, it.serialNumber]
                          .filter(Boolean)
                          .join(" · ")}
                      </div>
                    )}
                  </td>
                  <td className="px-2 py-2">{it.hsnSacCode || "-"}</td>
                  <td className="px-2 py-2 text-right tabular-nums">
                    {it.quantity} {it.unitName || ""}
                    {(it.freeQuantity || 0) > 0 && (
                      <span className="block text-slate-400">
                        +{it.freeQuantity} free
                      </span>
                    )}
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums">
                    {fmt(it.unitPrice)}
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums">
                    {fmt(it.taxableAmount)}
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums">
                    {fmt(tax)}
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums font-medium">
                    {fmt(it.lineTotal)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="mb-6 flex justify-end">
        <dl className="w-full max-w-xs space-y-1 text-xs">
          <div className="flex justify-between">
            <dt className="text-slate-500">Taxable</dt>
            <dd className="tabular-nums">₹ {fmt(challan.taxableAmount)}</dd>
          </div>
          {(challan.discountAmount || 0) > 0 && (
            <div className="flex justify-between">
              <dt className="text-slate-500">Discount</dt>
              <dd className="tabular-nums">
                ₹ {fmt(challan.discountAmount)}
              </dd>
            </div>
          )}
          {isInter ? (
            <div className="flex justify-between">
              <dt className="text-slate-500">IGST</dt>
              <dd className="tabular-nums">₹ {fmt(challan.igstAmount)}</dd>
            </div>
          ) : (
            <>
              <div className="flex justify-between">
                <dt className="text-slate-500">CGST</dt>
                <dd className="tabular-nums">₹ {fmt(challan.cgstAmount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">SGST</dt>
                <dd className="tabular-nums">₹ {fmt(challan.sgstAmount)}</dd>
              </div>
            </>
          )}
          {(challan.cessAmount || 0) > 0 && (
            <div className="flex justify-between">
              <dt className="text-slate-500">Cess</dt>
              <dd className="tabular-nums">₹ {fmt(challan.cessAmount)}</dd>
            </div>
          )}
          {(challan.roundOffAmount || 0) !== 0 && (
            <div className="flex justify-between">
              <dt className="text-slate-500">Round off</dt>
              <dd className="tabular-nums">
                ₹ {fmt(challan.roundOffAmount)}
              </dd>
            </div>
          )}
          <div className="flex justify-between border-t border-slate-200 pt-1 text-sm font-semibold">
            <dt>Grand total</dt>
            <dd className="tabular-nums">₹ {fmt(challan.grandTotal)}</dd>
          </div>
        </dl>
      </div>

      {/* Remarks */}
      {(challan.remarks || challan.termsAndConditions) && (
        <div className="space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
          {challan.remarks && (
            <div>
              <p className="font-semibold text-slate-700">Remarks</p>
              <p>{challan.remarks}</p>
            </div>
          )}
          {challan.termsAndConditions && (
            <div>
              <p className="font-semibold text-slate-700">
                Terms & conditions
              </p>
              <p className="whitespace-pre-wrap">
                {challan.termsAndConditions}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Signatures */}
      <div className="mt-10 grid grid-cols-2 gap-8 text-xs text-slate-500">
        <div>
          <div className="mb-12 border-b border-dashed border-slate-300" />
          <p>Authorised signatory (Consigner)</p>
        </div>
        <div>
          <div className="mb-12 border-b border-dashed border-slate-300" />
          <p>Received by (Consignee)</p>
          {challan.receivedByName && (
            <p className="mt-1 text-slate-700">
              {challan.receivedByName}
              {challan.receivedByDesignation
                ? ` · ${challan.receivedByDesignation}`
                : ""}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
