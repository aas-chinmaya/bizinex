"use client";

import { useRouter } from "next/navigation";
import { FormPageHeader } from "@/modules/sales/shared/components/ui/form-page-header";
import { DeliveryChallanForm } from "./delivery-challan-form";

export default function DeliveryChallanCreatePage() {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <FormPageHeader
        title="Create delivery challan"
        description="Enter source, destination, transport and item details manually"
      />
      <DeliveryChallanForm
        mode="create"
        onSuccess={() => {
          router.push("/sales/delivery-challans");
        }}
        onCancel={() => router.push("/sales/delivery-challans")}
      />
    </div>
  );
}
