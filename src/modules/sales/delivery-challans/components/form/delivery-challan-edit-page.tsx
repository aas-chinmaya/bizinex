"use client";

import { useRouter } from "next/navigation";
import { FormPageHeader } from "@/modules/sales/shared/components/ui/form-page-header";
import { useGetDeliveryChallanQuery } from "../../api/delivery-challan.api";
import { DeliveryChallanForm } from "./delivery-challan-form";

interface Props {
  id: string;
}

export default function DeliveryChallanEditPage({ id }: Props) {
  const router = useRouter();
  const { data, isLoading, isError } = useGetDeliveryChallanQuery(id);

  if (isLoading) {
    return (
      <div className="flex min-h-[240px] items-center justify-center text-sm text-slate-500">
        Loading delivery challan…
      </div>
    );
  }

  if (isError || !data?.data) {
    return (
      <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 text-sm text-slate-500">
        <p>Could not load delivery challan.</p>
        <button
          type="button"
          className="text-primary underline"
          onClick={() => router.push("/sales/delivery-challans")}
        >
          Back to list
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <FormPageHeader
        title={`Edit ${data.data.challanNumber || "delivery challan"}`}
        description="Update source, destination, transport and item details"
      />
      <DeliveryChallanForm
        mode="edit"
        deliveryChallan={data.data}
        onSuccess={() => {
          router.push(`/sales/delivery-challans/${id}`);
        }}
        onCancel={() => router.push(`/sales/delivery-challans/${id}`)}
      />
    </div>
  );
}
