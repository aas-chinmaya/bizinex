export const getApiError = (err: unknown): string => {
  const e = err as { data?: any; message?: string } | undefined;
  if (typeof e?.data === "string") return e.data;
  return e?.data?.message ?? e?.message ?? "Something went wrong.";
};

export const fmtDate = (v?: string | null) =>
  v ? new Date(v).toLocaleDateString("en-IN") : "—";

export const fmtMoney = (v?: string | number | null) =>
  Number(v ?? 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const fmtQty = (v?: string | number | null) =>
  Number(v ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 4 });

export const toDateInput = (v?: string | null) => (v ? v.slice(0, 10) : "");

export const poLabel = (po?: { poNumber?: string; purchaseOrderNumber?: string; id: string }) =>
  po?.poNumber ?? po?.purchaseOrderNumber ?? po?.id ?? "";

export const vendorLabel = (v?: Record<string, any>) =>
  v?.name ?? v?.vendorName ?? v?.companyName ?? "";
