"use client";
 
import { PurchaseOrderForm } from "@/modules/purchase/purchase-orders";
 
export default function Page() {
  // TODO: pass vendors from your vendor slice, e.g.
  // const vendors = useSelector(...).map(v => ({ id: v.id, label: v.name }));
  return <PurchaseOrderForm />;
}