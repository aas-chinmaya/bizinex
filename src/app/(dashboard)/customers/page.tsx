"use client";

import { useEffect } from "react";
import { RefreshCw, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchCustomerOverviewDashboard } from "@/modules/customers/store/customerOverview.slice";
import CustomerDashboard from "@/modules/customers/components/dashboard/customerDashboard";

export default function Page() {
  const dispatch = useAppDispatch();
  const { data, loading, error } = useAppSelector((state) => state.customerOverview);

  useEffect(() => {
    const request = dispatch(fetchCustomerOverviewDashboard());
    return () => request.abort();
  }, [dispatch]);

  if (loading && !data) {
    return (
      <div className="flex min-h-[360px] flex-col items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-secondary border-t-primary" />
        <p className="mt-4 text-sm font-medium text-muted">Loading customer dashboard...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="flex min-h-[360px] items-center justify-center px-4">
        <section className="w-full max-w-md rounded-2xl border border-border/60 bg-white p-8 text-center shadow-sm">
          <Users className="mx-auto h-9 w-9 text-muted-foreground" aria-hidden="true" />
          <h1 className="mt-3 text-lg font-semibold text-text">Could not load customer dashboard</h1>
          <p role="alert" className="mt-2 text-sm text-muted-foreground">{error}</p>
          <Button
            type="button"
            className="mt-5 gap-2"
            onClick={() => dispatch(fetchCustomerOverviewDashboard())}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try again
          </Button>
        </section>
      </div>
    );
  }

  return <CustomerDashboard data={data} />;
}
