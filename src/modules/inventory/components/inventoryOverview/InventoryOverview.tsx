"use client";

import { useMemo, useState } from "react";
import {
  Boxes,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronDown,
  CircleAlert,
  Package,
  TriangleAlert,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Period = 6 | 12;

const monthlyReceived = [
  760, 820, 910, 840, 980, 890, 1050, 940, 1120, 1010, 1190, 1080,
];
const monthlyIssued = [
  540, 590, 660, 610, 730, 680, 790, 720, 860, 810, 950, 880,
];

const movingProducts = [
  { name: "Wireless Mouse", units: 184 },
  { name: "USB-C Adapter", units: 156 },
  { name: "Keyboard Pro", units: 139 },
  { name: "Laptop Stand", units: 112 },
  { name: "HDMI Cable", units: 96 },
];

const summaryCards = [
  {
    label: "Total Products",
    value: "1,248",
    description: "Products in your inventory",
    icon: Boxes,
    iconStyle: "bg-blue-50 text-blue-600",
  },
  {
    label: "Total Stock Quantity",
    value: "8,540",
    description: "Units currently on hand",
    icon: Package,
    iconStyle: "bg-indigo-50 text-indigo-600",
  },
  {
    label: "Low Stock Items",
    value: "124",
    description: "Below minimum stock level",
    icon: TriangleAlert,
    iconStyle: "bg-amber-50 text-amber-600",
  },
  {
    label: "Out of Stock Items",
    value: "62",
    description: "Products with zero stock",
    icon: CircleAlert,
    iconStyle: "bg-red-50 text-red-600",
  },
];

function toDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function fromDateInputValue(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function getRangeStart(endDate: Date, period: Period) {
  return new Date(endDate.getFullYear(), endDate.getMonth() - period + 1, 1);
}

export default function InventoryOverview() {
  const [period, setPeriod] = useState<Period>(6);
  const [endDate, setEndDate] = useState(() => toDateInputValue(new Date()));
  const [draftEndDate, setDraftEndDate] = useState(endDate);
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const end = useMemo(() => fromDateInputValue(endDate), [endDate]);
  const start = getRangeStart(end, period);
  const dateRangeLabel = `${formatDate(start)} – ${formatDate(end)}`;

  const movement = useMemo(
    () =>
      Array.from({ length: period }, (_, index) => {
        const date = new Date(
          end.getFullYear(),
          end.getMonth() - period + index + 1,
          1,
        );

        return {
          month: new Intl.DateTimeFormat("en-US", { month: "short" }).format(
            date,
          ),
          received: monthlyReceived[date.getMonth()],
          issued: monthlyIssued[date.getMonth()],
        };
      }),
    [end, period],
  );

  const topProducts = useMemo(() => {
    const monthIndexes = movement.map((_, index) => {
      const date = new Date(
        end.getFullYear(),
        end.getMonth() - period + index + 1,
        1,
      );
      return date.getMonth();
    });

    return movingProducts
      .map((product, productIndex) => {
        const factor = 1 - productIndex * 0.13;
        const units = monthIndexes.reduce(
          (total, monthIndex) =>
            total +
            Math.round(monthlyIssued[monthIndex] * factor * 0.035),
          0,
        );

        return { ...product, units };
      })
      .sort((first, second) => second.units - first.units)
      .slice(0, 5);
  }, [end, movement, period]);

  const highestMovement = topProducts[0]?.units ?? 0;

  const applyDate = () => {
    if (
      !draftEndDate ||
      Number.isNaN(fromDateInputValue(draftEndDate).getTime())
    ) {
      return;
    }

    setEndDate(draftEndDate);
    setDatePickerOpen(false);
  };

  return (
    <div className="space-y-6 pb-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Inventory Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor stock levels and inventory movement at a glance.
          </p>
        </div>

        <div className="relative">
          <button
            type="button"
            aria-expanded={datePickerOpen}
            onClick={() => {
              setDraftEndDate(endDate);
              setDatePickerOpen((open) => !open);
            }}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 shadow-sm transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <CalendarDays size={16} className="text-slate-500" aria-hidden="true" />
            <span>{dateRangeLabel}</span>
            <ChevronDown size={15} className="text-slate-400" aria-hidden="true" />
          </button>

          {datePickerOpen && (
            <div className="absolute right-0 z-20 mt-2 w-[min(19rem,calc(100vw-2rem))] rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
              <label
                htmlFor="inventory-range-end"
                className="text-sm font-medium text-slate-700"
              >
                Select range end date
              </label>
              <p className="mt-1 text-xs text-slate-500">
                The selected period is applied to both panels.
              </p>
              <input
                id="inventory-range-end"
                type="date"
                value={draftEndDate}
                onChange={(event) => setDraftEndDate(event.target.value)}
                className="mt-3 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDatePickerOpen(false)}
                  className="rounded-md px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={applyDate}
                  className="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  Apply
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      <section
        aria-label="Current inventory summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {card.label}
                  </p>
                  <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
                    {card.value}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500">
                    {card.description}
                  </p>
                </div>
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${card.iconStyle}`}
                >
                  <Icon size={19} aria-hidden="true" />
                </span>
              </div>
            </article>
          );
        })}
      </section>

      <section className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-[1.35fr_1fr]">
        <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <ChartNoAxesCombined size={18} aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Stock Movement Trend
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Stock received and issued over time
                </p>
              </div>
            </div>
            <label className="relative flex w-fit items-center">
              <span className="sr-only">Stock movement period</span>
              <select
                value={period}
                onChange={(event) =>
                  setPeriod(Number(event.target.value) as Period)
                }
                className="h-9 appearance-none rounded-md border border-slate-200 bg-white py-1.5 pl-3 pr-8 text-xs font-medium text-slate-700 outline-none transition-colors hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value={6}>Last 6 Months</option>
                <option value={12}>Last 12 Months</option>
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-2.5 text-slate-400"
                aria-hidden="true"
              />
            </label>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
            <span className="flex items-center gap-2">
              <span className="size-2.5 rounded-sm bg-blue-600" />
              Stock Received
            </span>
            <span className="flex items-center gap-2">
              <span className="size-2.5 rounded-sm bg-sky-300" />
              Stock Issued
            </span>
          </div>

          <div className="mt-3 h-[280px] w-full">
            {movement.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={movement}
                  margin={{ top: 14, right: 10, left: -16, bottom: 0 }}
                  barGap={5}
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="#edf1f5"
                    strokeDasharray="3 3"
                  />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    tickMargin={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fill: "#64748b" }}
                    tickMargin={8}
                    width={42}
                    tickFormatter={(value: number) =>
                      Number(value).toLocaleString()
                    }
                    label={{
                      value: "Quantity",
                      angle: -90,
                      position: "insideLeft",
                      offset: 18,
                      style: { fill: "#64748b", fontSize: 10 },
                    }}
                  />
                  <Tooltip
                    cursor={{ fill: "#f8fafc" }}
                    formatter={(value, name) => [
                      Number(value).toLocaleString(),
                      name,
                    ]}
                    contentStyle={{
                      border: "1px solid #e2e8f0",
                      borderRadius: 8,
                      boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
                      fontSize: 12,
                    }}
                  />
                  <Bar
                    dataKey="received"
                    name="Stock Received"
                    fill="#2563eb"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                    animationDuration={350}
                  />
                  <Bar
                    dataKey="issued"
                    name="Stock Issued"
                    fill="#7dd3fc"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                    animationDuration={350}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-slate-200 text-sm text-slate-500">
                No stock movement data is available for this period.
              </div>
            )}
          </div>
        </article>

        <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Boxes size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Top Moving Products
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Ranked by stock issued · {period} month period
              </p>
            </div>
          </div>

          {topProducts.length > 0 ? (
            <ol className="mt-5 divide-y divide-slate-100">
              {topProducts.map((product, index) => (
                <li
                  key={product.name}
                  className="flex items-center gap-3 py-3.5 first:pt-1"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {product.name}
                      </p>
                      <p className="shrink-0 text-xs font-semibold tabular-nums text-slate-700">
                        {product.units.toLocaleString()}{" "}
                        <span className="font-normal text-slate-500">units</span>
                      </p>
                    </div>
                    <div
                      className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"
                      role="progressbar"
                      aria-label={`${product.name} movement relative to top product`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={
                        highestMovement
                          ? Math.round((product.units / highestMovement) * 100)
                          : 0
                      }
                    >
                      <div
                        className="h-full rounded-full bg-blue-500 transition-all duration-300"
                        style={{
                          width: `${
                            highestMovement
                              ? Math.max(
                                  4,
                                  (product.units / highestMovement) * 100,
                                )
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <div className="mt-5 flex min-h-[280px] items-center justify-center rounded-lg border border-dashed border-slate-200 px-5 text-center text-sm text-slate-500">
              No stock movement data is available for this period.
            </div>
          )}
        </article>
      </section>
    </div>
  );
}
