"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { setGRNFilters, resetGRNFilters } from "../store/grnSlice";
import { useGRNDispatch, useGRNSelector } from "../store/grn.hooks";
import { GRN_STATUS_LABEL, type GRNStatus } from "../types/grn.types";

const ALL_STATUSES = "ALL";

// shared by search, status trigger and date inputs so the row always lines up
const controlClass = "h-10 bg-white px-3 text-sm";

export default function GRNFilters() {
  const dispatch = useGRNDispatch();
  const filters = useGRNSelector((s) => s.grn.filters);
  const [search, setSearch] = useState(filters.search);

  // debounce search so we don't fire a request per keystroke
  useEffect(() => {
    const t = setTimeout(() => {
      if (search !== filters.search) dispatch(setGRNFilters({ search }));
    }, 400);
    return () => clearTimeout(t);
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  // keep the box in sync when filters are reset from elsewhere
  useEffect(() => {
    setSearch(filters.search);
  }, [filters.search]);

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="relative w-64">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/40"
        />
        <Input
          type="search"
          className={`${controlClass} pl-9 placeholder:text-xs`}
          placeholder="Search GRN no. or invoice no."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Select
        value={filters.grnStatus || ALL_STATUSES}
        onValueChange={(value) =>
          dispatch(
            setGRNFilters({
              grnStatus: value === ALL_STATUSES ? "" : (value as GRNStatus),
            })
          )
        }
      >
        <SelectTrigger className={`${controlClass} sm:w-48`}>
          <SelectValue placeholder="All statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_STATUSES}>All statuses</SelectItem>
          {(Object.keys(GRN_STATUS_LABEL) as GRNStatus[]).map((s) => (
            <SelectItem key={s} value={s}>
              {GRN_STATUS_LABEL[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <label className="flex items-center gap-1 text-xs text-muted">
        From
        <Input
          type="date"
          className={`${controlClass} w-40`}
          value={filters.startDate}
          onChange={(e) => dispatch(setGRNFilters({ startDate: e.target.value }))}
        />
      </label>

      <label className="flex items-center gap-1 text-xs text-muted">
        To
        <Input
          type="date"
          className={`${controlClass} w-40`}
          value={filters.endDate}
          onChange={(e) => dispatch(setGRNFilters({ endDate: e.target.value }))}
        />
      </label>

      <button
        className="h-10 rounded-lg border border-primary/40 bg-white px-4 text-sm font-medium text-primary hover:bg-secondary"
        onClick={() => {
          setSearch("");
          dispatch(resetGRNFilters());
        }}
      >
        Reset
      </button>
    </div>
  );
}