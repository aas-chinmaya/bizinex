import type { PurchaseRequestStatus } from "../types/purchaseRequest.types";

interface Props {
  status: PurchaseRequestStatus | string;
}

const statusStyles: Record<string, string> = {
  DRAFT: "bg-[#748cab]/15 text-[#748cab]",
  PENDING_APPROVAL: "bg-[#fcbf49]/20 text-[#9a6a00]",
  APPROVED: "bg-[#73a942]/15 text-[#73a942]",
  REJECTED: "bg-[#e5383b]/10 text-[#e5383b]",
  CANCELLED: "bg-muted/10 text-muted",
};

export default function PurchaseRequestStatusBadge({ status }: Props) {
  const normalizedStatus = status?.toUpperCase() || "DRAFT";

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusStyles[normalizedStatus] || statusStyles.DRAFT
        }`}
    >
      {normalizedStatus.replaceAll("_", " ")}
    </span>
  );
}