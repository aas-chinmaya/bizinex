"use client";

import Link from "next/link";
import { useGetGRNByIdQuery } from "../services/grnApi";
import { GRN_EDITABLE } from "../types/grn.types";
import { getApiError } from "../utils/grn.utils";
import GRNForm from "./GRNForm";

export default function GRNEditLoader({ id }: { id: string }) {
  const { data: grn, isLoading, error } = useGetGRNByIdQuery(id);

  if (isLoading) return <p className="text-sm text-gray-500">Loading…</p>;
  if (error || !grn) return <p className="text-sm text-red-600">{getApiError(error) || "GRN not found."}</p>;

  if (!GRN_EDITABLE.includes(grn.grnStatus)) {
    return (
      <p className="text-sm">
        Only draft or rejected GRNs can be edited.{" "}
        <Link href={`/purchase/grn/view?id=${id}`} className="text-blue-600 hover:underline">Back to GRN</Link>
      </p>
    );
  }
  return <GRNForm initial={grn} />;
}
