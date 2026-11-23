import type { useGetRFQByIdQuery } from "@/modules/purchase/rfqs/services/rfqApi";

/* ---------- Pagination ---------- */

export type PageItem = number | "...";

export const getPageNumbers = (current: number, total: number): PageItem[] => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: PageItem[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("...");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push("...");

  pages.push(total);
  return pages;
};

/* ---------- RFQ details helpers ---------- */

type RFQResponse = NonNullable<ReturnType<typeof useGetRFQByIdQuery>["data"]>;
export type RFQDetails = NonNullable<RFQResponse["data"]>;
export type RFQItem = RFQDetails["items"][number];
export type RFQVendor = RFQDetails["vendors"][number];

export function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("en-IN");
}

export function getErrorMessage(error: unknown) {
  const apiError = error as {
    data?: { message?: string };
    error?: string;
    message?: string;
  };

  return (
    apiError?.data?.message ??
    apiError?.message ??
    apiError?.error ??
    "The operation failed. Please try again."
  );
}