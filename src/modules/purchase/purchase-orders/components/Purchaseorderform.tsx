"use client";

import { useMemo, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "@/components/ui/select";
import { getApiErrorMessage, useCreatePurchaseOrderMutation, useUpdatePurchaseOrderMutation, useGetVendorOptionsQuery, useGetProductOptionsQuery, useGetUnitOptionsQuery, } from "@/modules/purchase/purchase-orders/services/Purchaseorderapi";
import type { CreatePurchaseOrderPayload, PurchaseOrder, } from "@/modules/purchase/purchase-orders/types/Purchaseorder.types";
import { Button } from "@/components/ui/button";

interface Props {
  initial?: PurchaseOrder;
}

interface ItemRow {
  key: string;
  productId: string;
  itemCode: string;
  itemName: string;
  hsnSacCode: string;
  unitName: string;
  orderedQty: string;
  unitPrice: string;
  discountPercent: string;
  taxRate: string;
}

const newRow = (): ItemRow => ({
  key: crypto.randomUUID(),
  productId: "",
  itemCode: "",
  itemName: "",
  hsnSacCode: "",
  unitName: "",
  orderedQty: "1",
  unitPrice: "0",
  discountPercent: "0",
  taxRate: "0",
});

const round = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100;
const num = (v: string) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const toDateInput = (d?: string | null) => (d ? d.slice(0, 10) : "");

const lineCalc = (r: ItemRow) => {
  const sub = round(num(r.orderedQty) * num(r.unitPrice));
  const disc = round((sub * num(r.discountPercent)) / 100);
  const taxable = round(sub - disc);
  const tax = round((taxable * num(r.taxRate)) / 100);
  return { sub, disc, taxable, tax, total: round(taxable + tax) };
};

const input = "w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none";
const summaryInput = "h-8 w-24 shrink-0 rounded-md border border-slate-300 px-2 text-right text-sm focus:border-slate-900 focus:outline-none";
const label = "mb-1 block text-sm font-medium text-slate-700";
const selectTrigger = "w-full bg-white";

export default function PurchaseOrderForm({ initial }: Props) {
  const router = useRouter();
  const isEdit = !!initial;
  const submittingRef = useRef(false);

  const [createPo, { isLoading: creating }] = useCreatePurchaseOrderMutation();
  const [updatePo, { isLoading: updating }] = useUpdatePurchaseOrderMutation();

  const [vendorId, setVendorId] = useState(initial?.vendorId ?? "");
  const [poDate, setPoDate] = useState(toDateInput(initial?.poDate) || new Date().toISOString().slice(0, 10));
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState(toDateInput(initial?.expectedDeliveryDate));
  const [vendorQuotationNumber, setVQN] = useState(initial?.vendorQuotationNumber ?? "");
  const [vendorQuotationDate, setVQD] = useState(toDateInput(initial?.vendorQuotationDate));
  const [currency, setCurrency] = useState(initial?.currency ?? "INR");
  const [paymentTerms, setPaymentTerms] = useState(initial?.paymentTerms ?? "");
  const [deliveryTerms, setDeliveryTerms] = useState(initial?.deliveryTerms ?? "");
  const [deliveryAddress, setDeliveryAddress] = useState(initial?.deliveryAddress ?? "");
  const [billingAddress, setBillingAddress] = useState(initial?.billingAddress ?? "");
  const [termsAndConditions, setTerms] = useState(initial?.termsAndConditions ?? "");
  const [shippingCharges, setShipping] = useState(String(initial?.shippingCharges ?? "0"));
  const [otherCharges, setOther] = useState(String(initial?.otherCharges ?? "0"));
  const [roundOffAmount, setRoundOff] = useState(String(initial?.roundOffAmount ?? "0"));
  const [error, setError] = useState("");

  // Vendor dropdown (code shown, name auto-filled)
  const { data: vendorOptions = [], isLoading: vendorsLoading } = useGetVendorOptionsQuery();

  const vendorList =
    initial?.vendor && !vendorOptions.some((v) => v.id === initial.vendorId)
      ? [
        {
          id: initial.vendorId,
          code: (initial.vendor as { vendorCode?: string }).vendorCode ?? initial.vendorId,
          name: initial.vendor.vendorName ?? initial.vendor.name ?? "",
        },
        ...vendorOptions,
      ]
      : vendorOptions;

  const selectedVendor = vendorList.find((v) => v.id === vendorId);

  const { data: productOptions = [], isLoading: productsLoading } = useGetProductOptionsQuery();
  const { data: unitOptions = [], isLoading: unitsLoading } = useGetUnitOptionsQuery();

  const [rows, setRows] = useState<ItemRow[]>(
    initial?.items?.length
      ? initial.items.map((i) => ({
        key: crypto.randomUUID(),
        productId: i.productId ?? "",
        itemCode: i.itemCode ?? "",
        itemName: i.itemName,
        hsnSacCode: i.hsnSacCode ?? "",
        unitName: i.unitName ?? "",
        orderedQty: String(i.orderedQty),
        unitPrice: String(i.unitPrice),
        discountPercent: String(i.discountPercent ?? 0),
        taxRate: String(i.taxRate ?? 0),
      }))
      : [newRow()]
  );

  const patchRow = (key: string, patch: Partial<ItemRow>) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  const onProductChange = (key: string, productId: string) => {
    const p = productOptions.find((x) => x.id === productId);
    patchRow(key, {
      productId,
      itemName: p?.name ?? "",
      itemCode: p?.code ?? "",
    });
  };

  const totals = useMemo(() => {
    const t = rows.reduce(
      (a, r) => {
        const c = lineCalc(r);
        return { sub: a.sub + c.sub, disc: a.disc + c.disc, taxable: a.taxable + c.taxable, tax: a.tax + c.tax };
      },
      { sub: 0, disc: 0, taxable: 0, tax: 0 }
    );
    const grand = round(t.taxable + t.tax + num(shippingCharges) + num(otherCharges) + num(roundOffAmount));
    return { ...t, grand };
  }, [rows, shippingCharges, otherCharges, roundOffAmount]);

  const money = (v: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: currency || "INR" }).format(v);

  const validate = (): string => {
    if (!vendorId) return "Select a vendor.";
    if (!rows.length) return "Add at least one item.";
    for (const [i, r] of rows.entries()) {
      const n = i + 1;
      if (!r.productId.trim()) return `Item ${n}: select a product.`;
      if (!r.itemName.trim()) return `Item ${n}: enter an item name.`;
      if (num(r.orderedQty) <= 0) return `Item ${n}: quantity must be greater than zero.`;
      if (num(r.unitPrice) < 0) return `Item ${n}: unit price cannot be negative.`;
      if (num(r.discountPercent) > 100 || num(r.taxRate) > 100) return `Item ${n}: discount and tax cannot exceed 100%.`;
    }
    return "";
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    setError("");
    const msg = validate();
    if (msg) return setError(msg);
    submittingRef.current = true;

    const payload: CreatePurchaseOrderPayload = {
      vendorId,
      sourceType: "MANUAL",
      poDate,
      expectedDeliveryDate: expectedDeliveryDate || null,
      vendorQuotationNumber: vendorQuotationNumber || null,
      vendorQuotationDate: vendorQuotationDate || null,
      currency,
      paymentTerms: paymentTerms || null,
      deliveryTerms: deliveryTerms || null,
      deliveryAddress: deliveryAddress || null,
      billingAddress: billingAddress || null,
      termsAndConditions: termsAndConditions || null,
      shippingCharges: num(shippingCharges),
      otherCharges: num(otherCharges),
      roundOffAmount: num(roundOffAmount),
      items: rows.map((r) => ({
        itemType: "PRODUCT" as const,
        productId: r.productId,
        serviceId: null,
        itemCode: r.itemCode || null,
        itemName: r.itemName.trim(),
        hsnSacCode: r.hsnSacCode || null,
        unitName: r.unitName || null,
        orderedQty: num(r.orderedQty),
        unitPrice: num(r.unitPrice),
        discountPercent: num(r.discountPercent),
        taxRate: num(r.taxRate),
      })),
    };

    try {
      const res = isEdit
        ? await updatePo({ id: initial!.id, data: payload }).unwrap()
        : await createPo(payload).unwrap();
      router.push(`/purchase/purchase-orders/view?id=${res.data.id}`);
    } catch (err) {
      submittingRef.current = false;
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-6xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          {isEdit ? `Edit ${initial!.poNumber}` : "New purchase order"}
        </h1>
        <p className="text-sm text-slate-500">The PO number is assigned when you save.</p>
      </div>

      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <section className="grid gap-4 rounded-lg border border-slate-200 bg-white p-5 md:grid-cols-3">
        <div>
          <label className={label}>Vendor Id *</label>
          <Select value={vendorId} onValueChange={setVendorId} disabled={vendorsLoading}>
            <SelectTrigger className={selectTrigger}>
              <SelectValue placeholder={vendorsLoading ? "Loading vendors…" : "Select vendor code"} />
            </SelectTrigger>
            <SelectContent>
              {vendorList.map((v) => (
                <SelectItem key={v.id} value={v.id}>{v.code}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className={label}>Vendor name</label>
          <input
            className={`${input} bg-slate-50`}
            value={selectedVendor?.name ?? ""}
            placeholder="Shown after you select a code"
            readOnly
          />
        </div>
        <div>
          <label className={label}>PO date</label>
          <input type="date" className={input} value={poDate} onChange={(e) => setPoDate(e.target.value)} />
        </div>
        <div>
          <label className={label}>Expected delivery</label>
          <input type="date" className={input} value={expectedDeliveryDate} onChange={(e) => setExpectedDeliveryDate(e.target.value)} />
        </div>
        <div>
          <label className={label}>Vendor quotation no.</label>
          <input className={input} value={vendorQuotationNumber} onChange={(e) => setVQN(e.target.value)} />
        </div>
        <div>
          <label className={label}>Vendor Quotation date</label>
          <input type="date" className={input} value={vendorQuotationDate} onChange={(e) => setVQD(e.target.value)} />
        </div>
        <div>
          <label className={label}>Currency</label>
          <input className={input} maxLength={3} value={currency} onChange={(e) => setCurrency(e.target.value.toUpperCase())} />
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-medium text-slate-900">Items</h2>
          <Button type="button" variant="outline" size="sm" onClick={() => setRows((r) => [...r, newRow()])}>Add item</Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="text-left text-slate-600">
              <tr>
                <th className="pb-2 pr-2 font-medium">Item</th>
                <th className="pb-2 pr-2 font-medium">Unit</th>
                <th className="pb-2 pr-2 font-medium">Qty</th>
                <th className="pb-2 pr-2 font-medium">Unit price</th>
                <th className="pb-2 pr-2 font-medium">Disc %</th>
                <th className="pb-2 pr-2 font-medium">Tax %</th>
                <th className="pb-2 pr-2 text-right font-medium">Line total</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key} className="align-top">
                  <td className="pb-2 pr-2 min-w-[220px]">
                    <Select
                      value={r.productId}
                      onValueChange={(value) => onProductChange(r.key, value)}
                      disabled={productsLoading}
                    >
                      <SelectTrigger className={selectTrigger}>
                        <SelectValue placeholder={productsLoading ? "Loading products…" : "Select item"} />
                      </SelectTrigger>
                      <SelectContent>
                        {/* keeps the saved product visible when editing, even if it's not in the list */}
                        {r.productId && !productOptions.some((p) => p.id === r.productId) && (
                          <SelectItem value={r.productId}>{r.itemName}</SelectItem>
                        )}
                        {productOptions.map((p) => (
                          <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="pb-2 pr-2 min-w-[120px]">
                    <Select
                      value={r.unitName}
                      onValueChange={(value) => patchRow(r.key, { unitName: value })}
                      disabled={unitsLoading}>
                      <SelectTrigger className={selectTrigger}>
                        <SelectValue placeholder={unitsLoading ? "Loading…" : "Unit"} />
                      </SelectTrigger>
                      <SelectContent>
                        {r.unitName && !unitOptions.some((u) => u.unitName === r.unitName) && (
                          <SelectItem value={r.unitName}>{r.unitName}</SelectItem>
                        )}
                        {unitOptions.map((u) => (
                          <SelectItem key={u.id} value={u.unitName}>
                            {u.unitName} ({u.shortName})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="pb-2 pr-2">
                    <input type="number" min="0" step="any" className={`${input} w-24`} value={r.orderedQty}
                      onChange={(e) => patchRow(r.key, { orderedQty: e.target.value })} />
                  </td>
                  <td className="pb-2 pr-2">
                    <input type="number" min="0" step="any" className={`${input} w-28`} value={r.unitPrice}
                      onChange={(e) => patchRow(r.key, { unitPrice: e.target.value })} />
                  </td>
                  <td className="pb-2 pr-2">
                    <input type="number" min="0" max="100" step="any" className={`${input} w-20`} value={r.discountPercent}
                      onChange={(e) => patchRow(r.key, { discountPercent: e.target.value })} />
                  </td>
                  <td className="pb-2 pr-2">
                    <input type="number" min="0" max="100" step="any" className={`${input} w-20`} value={r.taxRate}
                      onChange={(e) => patchRow(r.key, { taxRate: e.target.value })} />
                  </td>
                  <td className="pb-2 pr-2 pt-2 text-right tabular-nums">{money(lineCalc(r).total)}</td>
                  <td className="pb-2 pt-1">
                    <Button type="button" variant="ghost" size="sm" disabled={rows.length === 1} onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))} className="text-red-600 hover:bg-red-50 hover:text-red-700">
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-3">
        <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 md:col-span-2">
          <div className="grid gap-4 md:grid-cols-2">
            <div><label className={label}>Payment terms</label>
              <input className={input} value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)} /></div>
            <div><label className={label}>Delivery terms</label>
              <input className={input} value={deliveryTerms} onChange={(e) => setDeliveryTerms(e.target.value)} /></div>
            <div><label className={label}>Delivery address</label>
              <textarea rows={3} className={input} value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} /></div>
            <div><label className={label}>Billing address</label>
              <textarea rows={3} className={input} value={billingAddress} onChange={(e) => setBillingAddress(e.target.value)} /></div>
          </div>
          <div><label className={label}>Terms and conditions</label>
            <textarea rows={3} className={input} value={termsAndConditions} onChange={(e) => setTerms(e.target.value)} /></div>
        </section>

        <section className="space-y-3 rounded-lg border border-slate-200 bg-white p-5 text-sm">
          <h2 className="text-lg font-medium text-slate-900">Summary</h2>
          <Row k="Subtotal" v={money(totals.sub)} />
          <Row k="Discount" v={`− ${money(totals.disc)}`} />
          <Row k="Taxable amount" v={money(totals.taxable)} />
          <Row k="Tax" v={money(totals.tax)} />
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-600">Shipping Charges</span>
            <input type="number" min="0" step="any" className={`${summaryInput} w-28 text-right`} value={shippingCharges} onChange={(e) => setShipping(e.target.value)} />
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-600">Other charges</span>
            <input type="number" min="0" step="any" className={`${summaryInput} w-28 text-right`} value={otherCharges} onChange={(e) => setOther(e.target.value)} />
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-600">Round off</span>
            <input type="number" step="any" className={`${summaryInput} w-28 text-right`} value={roundOffAmount} onChange={(e) => setRoundOff(e.target.value)} />
          </div>
          <div className="flex justify-between border-t pt-3 text-base font-semibold">
            <span>Grand total</span><span className="tabular-nums">{money(totals.grand)}</span>
          </div>
        </section>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={creating || updating}>
          {creating || updating ? "Saving…" : isEdit ? "Save changes" : "Save as draft"}
        </Button>
      </div>
    </form>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-600">{k}</span>
      <span className="tabular-nums">{v}</span>
    </div>
  );
}