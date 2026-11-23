"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { GRNDetail } from "@/modules/purchase/grn";

function ViewContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") ?? "";

  if (!id) return <p className="p-6 text-red-600">No GRN selected.</p>;
  return <GRNDetail id={id} />;
}

export default function Page() {
  return (
    <Suspense fallback={<p className="p-6 text-slate-500">Loading…</p>}>
      <ViewContent />
    </Suspense>
  );
}
