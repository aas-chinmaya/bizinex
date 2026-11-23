import type {
  RFQStatus,
  VendorInvitationStatus,
} from "../types/rfq.types";

type Status = RFQStatus | VendorInvitationStatus;

const statusStyles: Record<Status, string> = {
  READY_TO_SEND: "bg-[#0096c7]/15 text-[#0096c7]",
  SENT: "bg-green-100 text-green-700",
  PARTIALLY_SENT: "bg-yellow-100 text-yellow-800",
  CANCELLED: "bg-red-100 text-red-700",
  CLOSED: "bg-purple-100 text-purple-700",
  PENDING: "bg-[#fcbf49]/20 text-[#9a6a00]",
  FAILED: "bg-red-100 text-red-700",
};

export default function RFQStatusBadge({
  status,
}: {
  status: Status;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        statusStyles[status] ?? "bg-gray-100 text-gray-700"
      }`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}