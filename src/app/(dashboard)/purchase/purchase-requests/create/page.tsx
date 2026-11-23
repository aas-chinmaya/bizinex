"use client";

import Link from "next/link";
import PurchaseRequestForm from "@/modules/purchase/purchase-requests/components/PurchaseRequestForm";
import { ArrowLeft } from "lucide-react";

export default function CreatePurchaseRequestPage() {
  return (
    <div className="space-y-6 p-6">
      <div>
          <Link
            href="/purchase/purchase-requests"
            className="inline-flex items-center gap-1.5 text-muted hover:text-primary"
          >
            <ArrowLeft className="h-6 w-6" />
          </Link>

        <h1 className="mt-3 text-2xl font-semibold">
          New Purchase Request
        </h1>

        <p className="mt-1 text-sm text-muted">
          Request the products your business needs to purchase.
        </p>
      </div>

      <PurchaseRequestForm />
    </div>
  );
}