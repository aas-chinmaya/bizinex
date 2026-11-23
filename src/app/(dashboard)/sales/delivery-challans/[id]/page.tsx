"use client";

import { use } from "react";
import DeliveryChallanView from "@/modules/sales/delivery-challans/components/view/delivery-challan-view";

export default function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <DeliveryChallanView id={id} />;
}
