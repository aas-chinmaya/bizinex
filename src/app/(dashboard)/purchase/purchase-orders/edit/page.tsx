"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  PurchaseOrderForm,
  useGetPurchaseOrderByIdQuery,
} from "@/modules/purchase/purchase-orders";

function EditContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") ?? "";

  const { data, isLoading, isError } = useGetPurchaseOrderByIdQuery(id, {
    skip: !id,
  });

  if (!id) return <p className="p-6 text-red-600">No purchase order selected.</p>;
  if (isLoading) return <p className="p-6 text-slate-500">Loading purchase order…</p>;
  if (isError || !data?.data)
    return <p className="p-6 text-red-600">Couldn’t load this purchase order.</p>;

  return <PurchaseOrderForm key={data.data.id} initial={data.data} />;
}

export default function Page() {
  return (
    <Suspense fallback={<p className="p-6 text-slate-500">Loading…</p>}>
      <EditContent />
    </Suspense>
  );
}