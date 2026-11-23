/** Shared TDS section list — full details in multi-select dropdown */
export const TDS_SECTIONS = [
  { value: "194A", label: "194A — Interest other than securities", short: "194A", defaultRate: 10 },
  { value: "194C", label: "194C — Contractors / sub-contractors", short: "194C", defaultRate: 2 },
  { value: "194H", label: "194H — Commission or brokerage", short: "194H", defaultRate: 5 },
  { value: "194I", label: "194I — Rent", short: "194I", defaultRate: 10 },
  { value: "194J", label: "194J — Professional / technical fees", short: "194J", defaultRate: 10 },
  { value: "194O", label: "194O — E-commerce operator", short: "194O", defaultRate: 1 },
  { value: "194Q", label: "194Q — Purchase of goods", short: "194Q", defaultRate: 0.1 },
  { value: "194R", label: "194R — Benefit / perquisite", short: "194R", defaultRate: 10 },
] as const;
