import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PO_STATUSES,
  type PurchaseOrderStatus,
} from "@/modules/purchase/purchase-orders/types/Purchaseorder.types";
import { statusLabel } from "@/modules/purchase/purchase-orders/components/Postatusbadge";

const ALL_STATUSES = "ALL";

interface Props {
  status: PurchaseOrderStatus | "";
  onStatusChange: (value: PurchaseOrderStatus | "") => void;
  // Optional: only rendered when onSearchChange is provided
  search?: string;
  onSearchChange?: (value: string) => void;
}

export default function POFilters({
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
          placeholder="Search PO number"
          className="w-full min-w-0 flex-1 bg-white sm:min-w-[400px]"
        />
      )}

      <Select
        value={status || ALL_STATUSES}
        onValueChange={(value) =>
          onStatusChange(value === ALL_STATUSES ? "" : (value as PurchaseOrderStatus))
        }
      >
        <SelectTrigger className="bg-white sm:w-48">
          <SelectValue placeholder="All statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_STATUSES}>All statuses</SelectItem>
          {PO_STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              {statusLabel(s)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}