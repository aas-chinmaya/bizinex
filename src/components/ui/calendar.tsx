"use client"

import * as React from "react"
import { DayPicker, type ClassNames } from "react-day-picker"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils";
/**
 * Calendar — compact (32px cell, text-xs), solid white, design-system colours only.
 *
 * Why this is bullet-proof:
 *  - react-day-picker v9 merges its own `rdp-*` class names under yours for every key you
 *    don't set (that caused the dark-blue arrows, bold/large days). We blank ALL keys first.
 *  - Background is `bg-white` (built-in Tailwind) — not a custom token that can resolve to nothing.
 *  - Table uses `border-separate` so rounded range ends actually render (radius is ignored
 *    on cells when `border-collapse: collapse`).
 */
export type CalendarProps = React.ComponentProps<typeof DayPicker>

const KEYS = [
  "root", "chevron", "day", "day_button", "caption_label", "dropdowns", "dropdown",
  "dropdown_root", "footer", "month_grid", "month_caption", "months_dropdown", "month",
  "months", "nav", "button_next", "button_previous", "week", "weeks", "weekday",
  "weekdays", "week_number", "week_number_header", "years_dropdown", "disabled",
  "hidden", "outside", "focused", "today", "range_end", "range_middle", "range_start",
  "selected",
] as const

const blank = Object.fromEntries(KEYS.map((k) => [k, ""])) as unknown as ClassNames

const navButton =
  "inline-flex size-7 items-center justify-center rounded-md text-muted transition-colors " +
  "hover:bg-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-2 " +
  "focus-visible:ring-primary/30 disabled:pointer-events-none disabled:opacity-40"

function Calendar({
  className,
  classNames,
  showOutsideDays = false,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("w-fit bg-white p-3 text-gray-900", className)}
      classNames={{
        ...blank,
        months: "relative flex flex-col gap-4 sm:flex-row",
        month: "flex flex-col gap-2",
        month_caption: "flex h-7 items-center justify-center",
        caption_label: "select-none text-xs font-semibold text-gray-900",
        nav: "absolute inset-x-0 top-0 flex h-7 items-center justify-between",
        button_previous: navButton,
        button_next: navButton,

        month_grid: "border-separate border-spacing-0",
        weekday:
          "size-8 select-none p-0 text-center text-[11px] font-medium text-muted",
        day: "size-8 p-0 text-center text-xs",
        day_button:
          "relative inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-xs font-medium text-gray-900 " +
          "transition-colors hover:bg-primary/10 hover:text-primary " +
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 " +
          "disabled:pointer-events-none disabled:opacity-40",

        // states — set on the <td>, styling the inner button
        today:
          "[&>button]:font-semibold [&>button]:ring-1 [&>button]:ring-inset [&>button]:ring-primary/50",
        selected:
          "[&>button]:bg-primary [&>button]:text-white [&>button]:hover:bg-primary [&>button]:hover:text-white",
        range_start: "rounded-l-md bg-secondary",
        range_end: "rounded-r-md bg-secondary",
        range_middle:
          "bg-secondary first:rounded-l-md last:rounded-r-md " +
          "[&>button]:rounded-none [&>button]:bg-secondary! [&>button]:text-gray-900! " +
          "[&>button]:hover:bg-primary/20!",
        outside: "text-gray-300",
        disabled: "opacity-40",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        // do NOT forward react-day-picker's className (rdp-chevron → dark fill)
        Chevron: ({ orientation }) =>
          orientation === "left" ? (
            <ChevronLeft className="size-4" />
          ) : (
            <ChevronRight className="size-4" />
          ),
      }}
      {...props}
    />
  )
}

export { Calendar }
