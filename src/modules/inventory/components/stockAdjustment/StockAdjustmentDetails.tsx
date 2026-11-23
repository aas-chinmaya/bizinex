"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpFromLine,
  Package,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Button, Card } from "@/components/ui";
import { notify } from "@/lib/toast";
import { stockAdjustmentService } from "@/modules/inventory/services/stock-adjustment.service";
import type { StockAdjustmentRecord } from "@/modules/inventory/types/stock-adjustment.types";

interface StockAdjustmentDetailsProps {
  adjustmentId: string;
}

function formatDate(value: string) {
  if (!value) return "—";

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function DetailField({
  label,
  value,
  className = "",
}: {
  label: string;
  value: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`min-w-0 ${className}`}>
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="mt-1 break-words text-sm leading-6 text-slate-900">
        {value}
      </dd>
    </div>
  );
}

export default function StockAdjustmentDetails({
  adjustmentId,
}: StockAdjustmentDetailsProps) {
  const router = useRouter();

  const [record, setRecord] = useState<StockAdjustmentRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError(false);
    setRecord(null);

    stockAdjustmentService
      .getAdjustmentById(adjustmentId)
      .then((adjustment) => {
        if (active) setRecord(adjustment);
      })
      .catch(() => {
        if (!active) return;

        setError(true);
        notify.error("Unable to load stock adjustment details.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [adjustmentId]);

  const isIncrease = record?.transactionType === "STOCK_ADJUSTMENT_IN";

  const OperationIcon = isIncrease ? ArrowDownToLine : ArrowUpFromLine;

  const imageUrl = record?.productImageUrl;
  const productName = record?.productName || record?.productId || "—";
  const productCode = record?.productCode || "—";
  const categoryName = record?.categoryName || "—";
  const brandName = record?.brandName || "—";
  const unitName = record?.unitName || "—";

  return (
    <div className="space-y-6">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-2"
        onClick={() => router.back()}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back
      </Button>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Stock Adjustment Details
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          View product information and stock adjustment details.
        </p>
      </div>

      {loading ? (
        <Card className="p-8">
          <p className="text-center text-sm text-slate-500">
            Loading stock adjustment...
          </p>
        </Card>
      ) : error || !record ? (
        <Card className="p-8">
          <p className="text-center text-sm text-red-600">
            Stock adjustment details could not be loaded.
          </p>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Product Details */}
          <Card className="p-6">
            <h2 className="mb-5 text-base font-semibold text-slate-900">
              Product Details
            </h2>

            <div className="flex flex-col gap-6 sm:flex-row">
              {/* Product Image */}
              <div className="relative flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                {imageUrl ? (
                  <Image
                    src={imageUrl}
                    alt={`${productName} product image`}
                    fill
                    sizes="128px"
                    unoptimized
                    className="object-contain p-2"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <Package className="h-10 w-10 text-slate-400" aria-hidden="true" />
                )}
              </div>

              {/* Product Information */}
              <dl className="grid flex-1 grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                <DetailField label="Product Name" value={productName} />

                <DetailField
                  label="Product Code"
                  value={
                    <span className="font-mono text-xs">{productCode}</span>
                  }
                />

                <DetailField label="Category" value={categoryName} />

                <DetailField label="Brand" value={brandName} />

                <DetailField label="Inventory Unit" value={unitName} />
              </dl>
            </div>
          </Card>

          {/* Stock Adjustment Details */}
          <Card className="p-6">
            <h2 className="mb-5 text-base font-semibold text-slate-900">
              Stock Adjustment Details
            </h2>

            <dl className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
              <DetailField
                label="Transaction ID"
                value={
                  <span className="font-mono text-xs">{record.id}</span>
                }
              />

              <DetailField
                label="Operation"
                value={
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                      isIncrease
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    <OperationIcon size={13} aria-hidden="true" />
                    {isIncrease ? "Stock Increase" : "Stock Decrease"}
                  </span>
                }
              />

              <DetailField
                label="Before Adjustment Quantity"
                value={
                  <span className="font-medium tabular-nums">
                    {record.previousQuantity?.toLocaleString() ?? "—"}
                  </span>
                }
              />

              <DetailField
                label="Adjustment Quantity"
                value={
                  <span className="font-medium tabular-nums">
                    {isIncrease ? "+" : "−"}
                    {record.quantity.toLocaleString()}
                  </span>
                }
              />

              <DetailField
                label="After Adjustment Quantity"
                value={
                  <span className="font-semibold tabular-nums">
                    {record.newQuantity?.toLocaleString() ?? "—"}
                  </span>
                }
              />

              <DetailField
                label="Date"
                value={formatDate(record.createdAt)}
              />

              {/* Reason / Description */}
              <DetailField
                label="Reason / Description"
                className="sm:col-span-2 lg:col-span-3"
                value={
                  <div className="min-h-24 whitespace-pre-wrap break-words rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 leading-7 text-slate-700">
                    {record.reason || "No reason provided."}
                  </div>
                }
              />
            </dl>
          </Card>
        </div>
      )}
    </div>
  );
}