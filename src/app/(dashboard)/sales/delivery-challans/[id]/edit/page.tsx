"use client";

import { use } from "react";
import DeliveryChallanEditPage from "@/modules/sales/delivery-challans/components/form/delivery-challan-edit-page";

export default function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <DeliveryChallanEditPage id={id} />;
}
