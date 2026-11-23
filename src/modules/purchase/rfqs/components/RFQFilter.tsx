import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { RFQStatus } from "../types/rfq.types";

const ALL_STATUSES = "ALL";

const STATUS_OPTIONS: { value: RFQStatus; label: string }[] = [
  { value: "READY_TO_SEND", label: "Ready to send" },
  { value: "SENT", label: "Sent" },
  { value: "PARTIALLY_SENT", label: "Partially sent" }, 
  { value: "CANCELLED", label: "Cancelled" },
  { value: "CLOSED", label: "Closed" },
];

interface Props {
  status: RFQStatus | "";
  onStatusChange: (value: RFQStatus | "") => void;
  // Optional: only rendered when both are provided
  search?: string;
  onSearchChange?: (value: string) => void;
}

export default function RFQFilters({
  status,
  onStatusChange,
  search,
  onSearchChange,
}: Props) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      {onSearchChange && (
        <Input
          value={search ?? ""}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search RFQ number"
          className="w-full min-w-0 flex-1 bg-white sm:min-w-[400px]"
        />
      )}

      <Select
        value={status || ALL_STATUSES}
        onValueChange={(value) =>
          onStatusChange(value === ALL_STATUSES ? "" : (value as RFQStatus))
        }
      >
        <SelectTrigger className="bg-white sm:w-48">
          <SelectValue placeholder="All statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_STATUSES}>All statuses</SelectItem>
          {STATUS_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}