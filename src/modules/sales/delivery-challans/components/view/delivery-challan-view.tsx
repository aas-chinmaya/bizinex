"use client";

import { useRouter } from "next/navigation";
import { useGetDeliveryChallanQuery } from "../../api/delivery-challan.api";
import { DeliveryChallanViewHeader } from "./header/delivery-challan-view-header";
import { DeliveryChallanDocument } from "./preview/delivery-challan-document";

interface Props {
  id: string;
}

export default function DeliveryChallanView({ id }: Props) {
  const router = useRouter();
  const { data, isLoading, isError } = useGetDeliveryChallanQuery(id);

  if (isLoading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center text-sm text-slate-500">
        Loading delivery challan…
      </div>
    );
  }

  if (isError || !data?.data) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 text-sm text-slate-500">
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

  const challan = data.data;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <DeliveryChallanViewHeader challan={challan} onPrint={handlePrint} />
      <DeliveryChallanDocument challan={challan} />
    </div>
  );
}
