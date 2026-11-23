"use client"

import * as React from "react"
import { CalendarIcon } from "lucide-react"
import { differenceInCalendarDays, format } from "date-fns"
import type { DateRange } from "react-day-picker"
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export interface DateRangePickerProps {
  /** Currently applied range */
  value?: DateRange
  /** Fired only when the user presses Apply */
  onApply: (range: { from: Date; to: Date }) => void
  placeholder?: string
  disabled?: boolean
  minDate?: Date
  maxDate?: Date
  numberOfMonths?: 1 | 2
  align?: "start" | "center" | "end"
  className?: string
}

const fmt = (d: Date) => format(d, "dd MMM yyyy")

/**
 * Reusable date-range block: trigger + popover + compact calendar + Cancel/Apply.
 * Keeps its own draft state, so parent state/API only changes on Apply.
 */
export function DateRangePicker({
  value,
  onApply,
  placeholder = "Pick date range",
  disabled,
  minDate,
  maxDate,
  numberOfMonths = 1,
  align = "end",
  className,
}: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [draft, setDraft] = React.useState<DateRange | undefined>(value)

  const handleOpenChange = (next: boolean) => {
    if (next) setDraft(value) // always start from the applied range
    setOpen(next)
  }

  const handleApply = () => {
    if (!draft?.from) return
    onApply({ from: draft.from, to: draft.to ?? draft.from })
    setOpen(false)
  }

  const days =
    draft?.from && draft.to
      ? differenceInCalendarDays(draft.to, draft.from) + 1
      : draft?.from
        ? 1
        : 0

  const label = value?.from
    ? value.to
      ? `${fmt(value.from)} - ${fmt(value.to)}`
      : fmt(value.from)
    : placeholder

  const disabledDays = [
    ...(minDate ? [{ before: minDate }] : []),
    ...(maxDate ? [{ after: maxDate }] : []),
  ]

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        disabled={disabled}
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "h-8 min-w-0 justify-start gap-1.5 rounded-md border-gray-200 px-2.5 text-xs font-medium shadow-none sm:h-9 sm:min-w-[210px] sm:px-3",
          !value?.from && "text-muted",
          className
        )}
      >
        <CalendarIcon className="size-3.5 shrink-0 text-muted" />
        <span className="truncate">{label}</span>
      </PopoverTrigger>

      <PopoverContent
        align={align}
        sideOffset={6}
        style={{ backgroundColor: "#ffffff" }}
        className="z-50 w-auto gap-0 overflow-hidden rounded-lg border border-gray-200 bg-white p-0 shadow-lg ring-0"
      >
        <Calendar
          mode="range"
          numberOfMonths={numberOfMonths}
          defaultMonth={draft?.from ?? value?.from}
          selected={draft}
          onSelect={setDraft}
          disabled={disabledDays.length ? disabledDays : undefined}
          
        />

        <div className="flex items-center justify-between gap-2 border-t border-gray-100 bg-white px-3 py-2">
          <span className="text-[11px] text-muted">
            {days > 0 ? `${days} day${days > 1 ? "s" : ""}` : "Select dates"}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              className="h-7 px-3 text-xs"
              disabled={!draft?.from}
              onClick={handleApply}
            >
              Apply
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
