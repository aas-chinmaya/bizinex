

"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui";
import BusinessSetupWizard from "@/modules/business/setup/components/BusinessSetupWizard";

export default function BusinessSetupPage() {
  const router = useRouter();

  return (
    <main className="flex h-full w-full min-w-full flex-col overflow-hidden">
      <div className="mb-4 flex shrink-0 items-start gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Back to manage businesses"
          onClick={() => router.push("/business-setup/manage-business")}
          className="mt-0.5 shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">
            Setup Your Business
          </h2>

          <p className="mt-2 text-muted">
            Configure your business information, address, branches, bank
            details and documents before you start using Biznex.
          </p>
        </div>
      </div>

      <div className="flex h-full w-full min-w-full overflow-hidden rounded-2xl">
        <BusinessSetupWizard />
      </div>
    </main>
  );
}