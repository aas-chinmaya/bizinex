"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  CircleDollarSign,
  Code2,
  Edit,
  FileText,
  FolderTree,
  Hash,
  IndianRupee,
  Layers3,
  Percent,
  ShieldCheck,
  ToggleLeft,
  Wrench,
} from "lucide-react";

import { Card, Badge, Button, Switch } from "@/components/ui";
import Container from "@/components/common/Container";
import { notify } from "@/lib/toast";
import { serviceservice } from "@/modules/items/services/service.service";
import { ServiceRow } from "@/modules/items/types";

interface ServiceCardProps {
  service?: ServiceRow;
  serviceId: string;
}

export default function ServiceCard({
  service,
  serviceId,
}: ServiceCardProps) {
  const router = useRouter();

  const [currentService, setCurrentService] =
    useState<ServiceRow | null>(service ?? null);
  const [savingStatus, setSavingStatus] = useState(false);
  const [loadingService, setLoadingService] = useState(false);

  useEffect(() => {
    async function loadService() {
      try {
        setLoadingService(true);

        const response =
          await serviceservice.getServiceById(serviceId);

        const fetchedService =
          response?.data?.data?.data ??
          response?.data?.data ??
          response?.data;

        if (fetchedService) {
          setCurrentService(fetchedService);
        }
      } catch (error: any) {
        notify.error(
          error?.response?.data?.message ??
            "Unable to load service details."
        );
      } finally {
        setLoadingService(false);
      }
    }

    loadService();
  }, [serviceId]);

  async function handleStatusChange(nextStatus: boolean) {
    if (!currentService?.id) return;

    try {
      setSavingStatus(true);

      await serviceservice.updateServiceStatus(
        String(currentService.id),
        nextStatus
      );

      setCurrentService((previous) =>
        previous ? { ...previous, status: nextStatus } : previous
      );

      notify.success(
        nextStatus ? "Service activated." : "Service inactivated."
      );
    } catch (error: any) {
      notify.error(
        error?.response?.data?.message ??
          "Unable to update service status."
      );
    } finally {
      setSavingStatus(false);
    }
  }

  const isActive = Boolean(currentService?.status);

  const details = [
    {
      label: "Service Code",
      value: currentService?.serviceCode || "-",
      icon: Hash,
    },
    {
      label: "Category",
      value: currentService?.category?.categoryName || "-",
      icon: FolderTree,
    },
    {
      label: "Sub Category",
      value: currentService?.subCategory?.subCategoryName || "-",
      icon: Layers3,
    },
    {
      label: "HSN Code",
      value: currentService?.tax?.hsnCode || "-",
      icon: FileText,
    },
    {
      label: "SAC Code",
      value: currentService?.sacCode || "-",
      icon: Code2,
    },
    {
      label: "GST Rate",
      value: `${currentService?.gstRate ?? 0}%`,
      icon: Percent,
    },
  ];

  if (loadingService && !currentService) {
    return (
      <Container>
        <div className="space-y-5 py-4">
          <div className="h-5 w-36 animate-pulse rounded bg-muted" />
          <Card className="space-y-6 p-6">
            <div className="flex flex-col gap-5 sm:flex-row">
              <div className="h-32 w-32 animate-pulse rounded-2xl bg-muted" />
              <div className="flex-1 space-y-4">
                <div className="h-7 w-1/2 animate-pulse rounded bg-muted" />
                <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
              </div>
            </div>
          </Card>
        </div>
      </Container>
    );
  }

  if (!currentService) {
    return (
      <Container>
        <div className="py-12 text-center">
          <Wrench className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <h2 className="text-lg font-semibold">Service not found</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            This service could not be loaded.
          </p>
          <Button
            className="mt-5"
            variant="outline"
            onClick={() => router.back()}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </Button>
        </div>
      </Container>
    );
  }

  return (
    <div>
      <div className="space-y-6 pb-8">
        {/* Breadcrumb and actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm">
            <button
              type="button"
              onClick={() => router.back()}
              className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-primary transition bg-primary/10 hover:primary/5 hover:text-primary"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          </div>

          <Button
            onClick={() =>
              router.push(`/items/services/${currentService.id}/edit`)
            }
            className="gap-2"
          >
            <Edit className="h-4 w-4" />
            Edit Service
            <ArrowUpRight className="h-4 w-4 opacity-70" />
          </Button>
        </div>

        {/* Hero card */}
        <Card className="overflow-hidden border border-border/70 p-0 shadow-sm">
          <div className="h-1 bg-primary" />

          <div className="p-5 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-primary/15 bg-primary/5 sm:h-28 sm:w-28">
                <BriefcaseBusiness className="h-11 w-11 text-primary sm:h-14 sm:w-14" strokeWidth={1.5} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="break-words text-2xl font-bold tracking-tight sm:text-3xl">
                    {currentService.serviceName}
                  </h1>

                  <Badge
                    variant="outline"
                    className={
                      isActive
                        ? "gap-1.5 border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700"
                        : "gap-1.5 border-border bg-muted px-2.5 py-1 text-muted-foreground"
                    }
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isActive ? "bg-emerald-500" : "bg-muted-foreground"
                      }`}
                    />
                    {isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Review service information, pricing, tax classification,
                  and availability in your business catalog.
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                  <span className="inline-flex items-center gap-2 text-muted-foreground">
                    <Hash className="h-4 w-4 text-primary" />
                    <span>Code:</span>
                    <span className="font-medium text-foreground">
                      {currentService.serviceCode || "-"}
                    </span>
                  </span>

                  <span className="inline-flex items-center gap-2 text-muted-foreground">
                    <FolderTree className="h-4 w-4 text-primary" />
                    {currentService.category?.categoryName || "Uncategorized"}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-3 border-t pt-6 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl border border-border/70 p-4 transition-colors hover:border-primary/30">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CircleDollarSign className="h-4 w-4 text-primary" />
                  Service Charge
                </div>
                <p className="mt-2 text-2xl font-semibold tracking-tight">
                  <span className="mr-1 text-base font-medium text-muted-foreground">
                    ₹
                  </span>
                  {Number(currentService.serviceCharge ?? 0).toLocaleString(
                    "en-IN",
                    { maximumFractionDigits: 2 }
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-border/70 p-4 transition-colors hover:border-primary/30">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Percent className="h-4 w-4 text-primary" />
                  GST Rate
                </div>
                <p className="mt-2 text-2xl font-semibold tracking-tight">
                  {currentService.gstRate ?? 0}
                  <span className="ml-1 text-base font-medium text-muted-foreground">
                    %
                  </span>
                </p>
              </div>

              <div className="rounded-xl border border-border/70 p-4 transition-colors hover:border-primary/30 sm:col-span-2 lg:col-span-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Service Availability
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">
                      {isActive ? "Available" : "Unavailable"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {isActive
                        ? "Ready for business operations"
                        : "Not currently active"}
                    </p>
                  </div>
                  <Switch
                    checked={isActive}
                    onCheckedChange={handleStatusChange}
                    disabled={savingStatus}
                    aria-label="Toggle service status"
                  />
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Details and description */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <Card className="p-5 sm:p-6 lg:col-span-3">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <Layers3 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="font-semibold tracking-tight">
                  Service Information
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Classification and tax details
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
              {details.map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="flex min-w-0 items-start gap-3 border-t border-border/70 py-4"
                >
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted">
                      {label}
                    </p>
                    <p className="mt-1 break-words text-sm font-semibold">
                      {value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5 sm:p-6 lg:col-span-2">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="font-semibold tracking-tight">Description</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  About this service
                </p>
              </div>
            </div>

            <div className="min-h-32 rounded-xl border border-border/70 p-4">
              {currentService.description ? (
                <div
                  className="prose prose-sm max-w-none break-words text-foreground prose-headings:font-semibold prose-a:text-primary"
                  dangerouslySetInnerHTML={{
                    __html: currentService.description,
                  }}
                />
              ) : (
                <div className="flex min-h-24 flex-col items-center justify-center text-center">
                  <FileText className="mb-2 h-8 w-8 text-muted-foreground/50" />
                  <p className="text-sm font-medium text-muted-foreground">
                    No description added
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Add a description to provide more context about this service.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-5 flex items-start gap-3 rounded-xl bg-primary/5 p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-medium">Service record</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Keep the service classification and tax information accurate
                  for consistent billing and reporting.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
