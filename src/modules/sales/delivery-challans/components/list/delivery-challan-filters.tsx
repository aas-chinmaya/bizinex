"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DeliveryChallanFiltersProps {
  value: string;
  onChange: (value: string) => void;
  period: string;
  onPeriodChange: (value: string) => void;
  challanType?: string;
  onChallanTypeChange?: (value: string) => void;
}

export default function DeliveryChallanFilters({
  value,
  onChange,
  period,
  onPeriodChange,
  challanType = "",
  onChallanTypeChange,
}: DeliveryChallanFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select value={value || "all"} onValueChange={(v) => onChange(v === "all" ? "" : v)}>
        <SelectTrigger className="h-9 w-[140px]">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="DRAFT">Draft</SelectItem>
          <SelectItem value="ISSUED">Issued</SelectItem>
          <SelectItem value="IN_TRANSIT">In transit</SelectItem>
          <SelectItem value="RECEIVED">Received</SelectItem>
        </SelectContent>
      </Select>

      {onChallanTypeChange && (
        <Select
          value={challanType || "all"}
          onValueChange={(v) => onChallanTypeChange(v === "all" ? "" : v)}
        >
          <SelectTrigger className="h-9 w-[140px]">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="OUTWARD">Outward</SelectItem>
            <SelectItem value="TRANSFER">Transfer</SelectItem>
            <SelectItem value="JOB_WORK">Job work</SelectItem>
            <SelectItem value="OTHER">Other</SelectItem>
          </SelectContent>
        </Select>
      )}

      <Select value={period} onValueChange={onPeriodChange}>
        <SelectTrigger className="h-9 w-[140px]">
          <SelectValue placeholder="Period" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All time</SelectItem>
          <SelectItem value="today">Today</SelectItem>
          <SelectItem value="week">This week</SelectItem>
          <SelectItem value="month">This month</SelectItem>
          <SelectItem value="year">This year</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
