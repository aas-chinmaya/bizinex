import type { PurchaseOrderStatus } from "@/modules/purchase/purchase-orders/types/Purchaseorder.types";

const STYLES: Record<PurchaseOrderStatus, string> = {
DRAFT: "bg-[#0096c7]/15 text-[#0096c7]",
PENDING_APPROVAL: "bg-[#fcbf49]/20 text-[#9a6a00]",
APPROVED: "bg-[#73a942]/15 text-[#73a942]",
REJECTED: "bg-[#e5383b]/10 text-[#e5383b]",
SENT: "bg-[#0096c7]/15 text-[#0096c7]",
ACKNOWLEDGED: "bg-[#0077b6]/15 text-[#0077b6]",
PARTIALLY_RECEIVED: "bg-yellow-100 text-yellow-800",
FULLY_RECEIVED: "bg-green-100 text-green-700",
CLOSED: "bg-purple-100 text-purple-700",
CANCELLED: "bg-muted/10 text-muted",
};

export const statusLabel = (s: string) =>
  s.toLowerCase().replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

export default function POStatusBadge({ status }: { status: PurchaseOrderStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[status]}`}>
      {statusLabel(status)}
    </span>
  );
}