// One place for the look of the module.
// Colours: `primary` (your theme colour) + slate neutrals. Change the theme, this module follows.
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export const ui = {
  // buttons
  btn: `inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 ${focusRing} disabled:cursor-not-allowed disabled:opacity-50`,
  btnPrimary: `inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-primary bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary/90 ${focusRing} disabled:cursor-not-allowed disabled:opacity-50`,
  link: `text-sm font-medium text-primary hover:underline ${focusRing}`,
  linkDanger: `text-sm font-medium text-red-600 hover:underline focus-visible:outline-2 focus-visible:outline-red-600`,

  // form controls
  label: "text-xs font-medium text-slate-600",
  input:
    "h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20",
  inputSm:
    "h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20",
  inputReadOnly: "!border-slate-200 !bg-slate-50 font-medium !text-slate-600 focus:!ring-0",

  // surfaces
  card: "rounded-xl border border-slate-200 bg-white",
  cardHead: "border-b border-slate-200 px-5 py-4",
  cardTitle: "text-base font-semibold text-slate-900",
  cardSub: "mt-0.5 text-sm text-slate-500",
  rowTitle: "mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500",

  // messages
  noticeOk: "mb-4 rounded-lg border border-primary/25 bg-primary/5 px-4 py-3 text-sm text-slate-800",
  noticeError: "mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800",
  empty: "rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-14 text-center text-sm text-slate-500",

  // tables
  tableWrap: "overflow-x-auto rounded-lg border border-slate-200 bg-white",
  th: "whitespace-nowrap border-b border-slate-200 bg-slate-50 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500",
  td: "whitespace-nowrap border-b border-slate-100 px-4 py-3 text-sm text-slate-700",

  // page text
  pageTitle: "text-2xl font-bold tracking-tight text-slate-900",
  pageSub: "mt-1 max-w-2xl text-sm text-slate-500",
};
