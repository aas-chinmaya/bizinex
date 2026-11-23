import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { PurchaseRequestStatus } from "../types/purchaseRequest.types";

const ALL_STATUSES = "ALL";

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  status: PurchaseRequestStatus | "";
  onStatusChange: (value: PurchaseRequestStatus | "") => void;
}

export default function PurchaseRequestFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
}: Props) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Input
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search request number, product or remarks..."
        className="min-w-0 flex-1 bg-white"
      />

      <Select
        value={status || ALL_STATUSES}
        onValueChange={(value) =>
          onStatusChange(
            value === ALL_STATUSES ? "" : (value as PurchaseRequestStatus)
          )
        }
      >
        <SelectTrigger className="bg-white sm:w-48">
          <SelectValue placeholder="All statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_STATUSES}>All statuses</SelectItem>
          <SelectItem value="DRAFT">Draft</SelectItem>
          <SelectItem value="PENDING_APPROVAL">Pending approval</SelectItem>
          <SelectItem value="APPROVED">Approved</SelectItem>
          <SelectItem value="REJECTED">Rejected</SelectItem>
          <SelectItem value="CANCELLED">Cancelled</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}