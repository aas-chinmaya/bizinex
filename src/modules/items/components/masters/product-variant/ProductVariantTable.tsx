"use client";

import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";

import type { ProductVariantRecord } from "../../../types";

interface Props {
  records: ProductVariantRecord[];
  loading: boolean;
  loadingMessage: string;
  selectedProductId: string;
  search: string;
  page: number;
  pageSize: number;
  onDelete: (record: ProductVariantRecord) => void;
}

export default function ProductVariantTable({
  records,
  loading,
  loadingMessage,
  selectedProductId,
  search,
  page, 
  pageSize,
  onDelete,
}: Props) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th scope="col" className="w-20 px-5 py-3">No.</th>
            <th scope="col" className="px-5 py-3">Variant SKU</th>
            <th scope="col" className="px-5 py-3">Attributes</th>
            <th scope="col" className="w-28 px-5 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {loading ? (
            <tr>
              <td colSpan={4} className="px-5 py-10 text-center text-slate-500">
                {loadingMessage}
              </td>
            </tr>
          ) : !selectedProductId ? (
            <tr>
              <td colSpan={4} className="px-5 py-10 text-center text-slate-500">
                Select a product to view its variants.
              </td>
            </tr>
          ) : records.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-5 py-10 text-center text-slate-500">
                {search
                  ? "No product variants match your search."
                  : "No product variants yet. Add the first one to get started."}
              </td>
            </tr>
          ) : (
            records.map((record, index) => (
              <tr key={record.id} className="hover:bg-slate-50/70">
                <td className="px-5 py-4 text-slate-500">
                  {(page - 1) * pageSize + index + 1}
                </td>
                <td className="px-5 py-4 font-medium text-slate-900">
                  {record.sku || "—"}
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-2.5">
                    {record.attributes.map((attribute) => (
                      <span
                        key={`${record.id}-${attribute.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      >
                        <span className="font-medium text-slate-500">
                          {attribute.name}
                        </span>
                        <span className="font-semibold text-slate-800">
                          {attribute.value}
                        </span>
                      </span>
                    ))}
                    {record.attributes.length === 0 && (
                      <span className="text-xs text-slate-400">
                        No attributes
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-1">
                    {/* <Link
                      href={`/items/product-variant/${selectedProductId}/edit`}
                      aria-label="Edit product variants"
                      title="Edit product variants"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Pencil className="h-4 w-4" />
                    </Link> */}
                    <button
                      type="button"
                      aria-label={`Delete variant ${record.sku || ""}`}
                      title="Delete variant"
                      onClick={() => onDelete(record)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
