import { GRN_STATUS_LABEL, type GRNStatus } from "../types/grn.types";

const STYLES: Record<GRNStatus, string> = {
  DRAFT: "bg-[#0096c7]/15 text-[#0096c7]",
  PENDING_APPROVAL: "bg-[#fcbf49]/20 text-[#9a6a00]",
  APPROVED: "bg-[#73a942]/15 text-[#73a942]",
  REJECTED: "bg-[#e5383b]/10 text-[#e5383b]",
  CANCELLED: "bg-muted/10 text-muted",
};

export default function GRNStatusBadge({ status }: { status: GRNStatus }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[status]}`}>
      {GRN_STATUS_LABEL[status]}
    </span>
  );
}
