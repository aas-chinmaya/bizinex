"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, ArrowRight, Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { EmptyBusinessDashboard } from "@/config/dashboard";
import BusinessDetails from "@/modules/business/components/BusinessDetails";
import {
  fetchBusinesses,
  selectBusinessRecords,
  selectBusinessStatus,
  selectSelectedBusiness,
} from "@/modules/business/store/businessSlice";` `
import { useAppDispatch, useAppSelector } from "@/store/hooks";

function RegisterBusinessDialog() {
  const [open, setOpen] = useState(true);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-lg border-0 p-0">
        <div className="rounded-t-xl bg-gradient-to-br from-primary/10 via-white to-blue-50 p-6 pb-2">
          <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/20">
            <Building2 className="size-7" aria-hidden="true" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-slate-900">
              Set up your business
            </DialogTitle>
            <DialogDescription className="text-sm leading-6 text-slate-600">
              Your account doesn&apos;t have a registered business yet. Add your
              business to get started with invoices, purchases, inventory, and
              the rest of Biznex.
            </DialogDescription>
          </DialogHeader>
        </div>
        <DialogFooter className="p-6 pt-4">
          <Link
            href="/business-setup/add-business"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-8 text-base font-semibold text-white shadow-lg shadow-primary/20 ring-4 ring-primary/15 transition hover:scale-[1.01] hover:bg-primary/90 hover:ring-primary/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
          >
            Register your business
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const businesses = useAppSelector(selectBusinessRecords);
  const businessStatus = useAppSelector(selectBusinessStatus);
  const businessError = useAppSelector((state) => state.business.error);
  const selectedBusiness = useAppSelector(selectSelectedBusiness);
  const role = useAppSelector((state) => state.auth.user?.role?.trim().toUpperCase());

  useEffect(() => {
    if (businessStatus === "idle") {
      void dispatch(fetchBusinesses());
    }
  }, [businessStatus, dispatch]);

  if (businessStatus === "idle" || businessStatus === "loading") {
    return (
      <div className="flex min-h-72 items-center justify-center gap-3 text-sm text-slate-600" role="status">
        <Loader2 className="size-5 animate-spin text-primary" aria-hidden="true" />
        Loading your business…
      </div>
    );
  }

  if (businessStatus === "failed") {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-semibold text-slate-900">Couldn&apos;t load your business</h1>
        <p className="mt-2 text-sm text-red-700" role="alert">
          {businessError || "Please check your connection and try again."}
        </p>
        <Button
          type="button"
          className="mt-5"
          onClick={() => void dispatch(fetchBusinesses())}
        >
          Try again
        </Button>
      </section>
    );
  }

  if (businesses.length === 0) {
    const isBranchManager = role === "BRANCH MANAGER";
    const shouldPromptToRegister =
      !isBranchManager && role !== "SUPER ADMIN";

    return (
      <>
        <EmptyBusinessDashboard isBranchManager={isBranchManager} />
        {shouldPromptToRegister && <RegisterBusinessDialog />}
      </>
    );
  }

  const businessId = selectedBusiness?.id || String(businesses[0].id ?? "");
  if (!businessId) {
    return (
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900" role="alert">
        Your business was found, but it does not have a business ID. Please contact support.
      </section>
    );
  }

  return <BusinessDetails businessId={businessId} />;
}
