"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowLeft, Package } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button, Card } from "@/components/ui";
import { RichTextViewer } from "@/components/editor";
import { notify } from "@/lib/toast";
import { stockOverviewService } from "@/modules/inventory/services/stock-overview.service";
import type { StockOverviewProductDetails } from "@/modules/inventory/types/stock-overview.types";

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-slate-900">
        {value || "—"}
      </dd>
    </div>
  );
}

export default function StockOverviewDetails({
  inventoryId,
}: {
  inventoryId: string;
}) {
  const router = useRouter();
  const [product, setProduct] = useState<StockOverviewProductDetails | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    stockOverviewService
      .getInventoryDetails(inventoryId)
      .then((details) => {
        if (active) setProduct(details);
      })
      .catch(() => {
        if (!active) return;
        setLoadError(true);
        notify.error("Unable to load inventory record details.");
      }).finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [inventoryId]);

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
          Stock Product Details
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Product information and inventory quantities by branch.
        </p>
      </div>

      {loading ? (
        <Card className="p-8">
          <p className="text-center text-sm text-slate-500">
            Loading product details...
          </p>
        </Card>
      ) : loadError || !product ? (
        <Card className="p-8">
          <p className="text-center text-sm text-red-600">
            Product inventory details could not be loaded.
          </p>
        </Card>
      ) : (
        <>
          <Card className="p-6">
            <div className="flex flex-col gap-6 sm:flex-row">
              <div className="relative flex h-40 w-40 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
                <Package className="h-10 w-10" aria-hidden="true" />
                {product.imageUrl && (
                  <Image
                    src={product.imageUrl}
                    alt={`${product.name} product image`}
                    fill
                    sizes="160px"
                    unoptimized
                    className="bg-white object-contain p-2"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                )}
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-slate-900">
                  {product.name}
                </h2>
                <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                  
                
                  <Detail label="Product Code" value={product.code} />
                  
                  <Detail label="Barcode" value={product.barcode} />
                  <Detail label="HSN Code" value={product.hsnCode} />
                  <Detail label="Category" value={product.category} />
                  <Detail label="Subcategory" value={product.subCategory} />
                  <Detail label="Brand" value={product.brand} />
                  <Detail label="Inventory Unit" value={product.unit} />
                  <Detail label="Minimum Stock" value={product.minimumStock} />
                  <Detail label="Maximum Stock" value={product.maximumStock} />
                  <Detail label="Status" value={product.status} />
                </dl>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Description
            </h2>
            <RichTextViewer
              html={product.description}
              className="mt-4 max-h-96 overflow-y-auto break-words pr-2 text-slate-700"
              emptyText="No description available."
            />
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="font-semibold text-slate-900">Inventory</h2>
            </div>
            {product.inventory.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">
                No inventory records found.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1500px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                    
                      
                      
                       
                      
                      <th className="px-5 py-3 font-medium">Quantity</th>
                      <th className="px-5 py-3 font-medium">
                        Available Quantity
                      </th>
                      <th className="px-5 py-3 font-medium">
                        Reserved Quantity
                      </th>
                      <th className="px-5 py-3 font-medium">
                        Damaged Quantity
                      </th>
                      <th className="px-5 py-3 font-medium">
                        Blocked Quantity
                      </th>
                      <th className="px-5 py-3 font-medium">
                        Average Purchase Rate
                      </th>
                      <th className="px-5 py-3 font-medium">
                        Last Purchase Rate
                      </th>
                       
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {product.inventory.map((item, index) => (
                      <tr key={item.id || `${item.branchId}-${index}`}>
                       
                        <td className="px-5 py-3 tabular-nums text-slate-700">
                          {item.quantity}
                        </td>
                        <td className="px-5 py-3 tabular-nums text-slate-700">
                          {item.availableQuantity}
                        </td>
                        <td className="px-5 py-3 tabular-nums text-slate-700">
                          {item.reservedQuantity}
                        </td>
                        <td className="px-5 py-3 tabular-nums text-slate-700">
                          {item.damagedQuantity || "—"}
                        </td>
                        <td className="px-5 py-3 tabular-nums text-slate-700">
                          {item.blockedQuantity || "—"}
                        </td>
                        <td className="px-5 py-3 tabular-nums text-slate-700">
                          {item.averagePurchaseRate || "—"}
                        </td>
                        <td className="px-5 py-3 tabular-nums text-slate-700">
                          {item.lastPurchaseRate || "—"}
                        </td>
                       
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
