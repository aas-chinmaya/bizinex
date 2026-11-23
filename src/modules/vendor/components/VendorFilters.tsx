"use client";

import { Search } from "lucide-react";
import {
  Input,
  Button,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui";

interface VendorFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;

  status: string;
  onStatusChange: (value: string) => void;

  type: string;
  onTypeChange: (value: string) => void;

  state: string;
  onStateChange: (value: string) => void;

  clearFilters: () => void;
}

export default function VendorFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  type,
  onTypeChange,
  state,
  onStateChange,
  clearFilters,
}: VendorFiltersProps) {
  const hasActiveFilters =
    !!search ||
    (status && status !== "all") ||
    (type && type !== "all") ||
    (state && state !== "all");

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      {/* Search */}
      <div className="relative flex-1">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search vendor..."
          className="h-10 pl-9"
        />
      </div>

      {/* Status */}
      <Select value={status} onValueChange={onStatusChange}>
        <SelectTrigger className="h-10 w-full sm:w-36">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Status</SelectItem>
          <SelectItem value="Active">Active</SelectItem>
          <SelectItem value="Inactive">Inactive</SelectItem>
        </SelectContent>
      </Select>

      {/* Type */}
      <Select value={type} onValueChange={onTypeChange}>
        <SelectTrigger className="h-10 w-full sm:w-40">
          <SelectValue placeholder="Type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Types</SelectItem>
          <SelectItem value="Supplier">Supplier</SelectItem>
          <SelectItem value="Wholesaler">Wholesaler</SelectItem>
          <SelectItem value="Distributor">Distributor</SelectItem>
          <SelectItem value="Manufacturer">Manufacturer</SelectItem>
          <SelectItem value="Importer">Importer</SelectItem>
          <SelectItem value="Service Provider">Service Provider</SelectItem>
        </SelectContent>
      </Select>

      {/* State */}
      <Select value={state} onValueChange={onStateChange}>
        <SelectTrigger className="h-10 w-full sm:w-40">
          <SelectValue placeholder="State" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All States</SelectItem>
          <SelectItem value="Odisha">Odisha</SelectItem>
          <SelectItem value="West Bengal">West Bengal</SelectItem>
          <SelectItem value="Karnataka">Karnataka</SelectItem>
          <SelectItem value="Maharashtra">Maharashtra</SelectItem>
          <SelectItem value="Gujarat">Gujarat</SelectItem>
          <SelectItem value="Delhi">Delhi</SelectItem>
          <SelectItem value="Tamil Nadu">Tamil Nadu</SelectItem>
          <SelectItem value="Telangana">Telangana</SelectItem>
        </SelectContent>
      </Select>

      {/* Clear */}
      {hasActiveFilters && (
        <Button
          type="button"
          variant="outline"
          onClick={clearFilters}
          className="h-10"
        >
          Clear
        </Button>
      )}
    </div>
  );
}