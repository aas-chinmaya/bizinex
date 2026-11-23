"use client";

import { useEffect, useState } from "react";
import {
  useForm,
  FormProvider,
  useWatch,
  type Resolver,
  type FieldErrors,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { notify } from "@/lib/toast";
import { SalesSectionCard } from "@/modules/sales/shared/components/ui/sales-table";

import { deliveryChallanCreateSchema } from "../../schemas/delivery-challan.schema";
import {
  useCreateDeliveryChallanMutation,
  useUpdateDeliveryChallanMutation,
  useIssueDeliveryChallanMutation,
} from "../../api/delivery-challan.api";
import type {
  DeliveryChallanFormProps,
  DeliveryChallanFormValues,
} from "../../types/delivery-challan-form.types";
import {
  getDefaultDeliveryChallanValues,
  mapDeliveryChallanToFormValues,
  sanitizeCreatePayload,
  sanitizeUpdatePayload,
  resolveTaxType,
  resolveFinancialYear,
} from "../../utils/delivery-challan-form.utils";

import { DeliveryChallanHeaderFields } from "./delivery-challan-header-fields";
import { DeliveryChallanItemsSection } from "./delivery-challan-items-section";
import { DeliveryChallanRemarksTermsCard } from "./delivery-challan-summary";
import { DeliveryChallanFormActions } from "./delivery-challan-form-actions";

function firstErrorMessage(
  errors: FieldErrors<DeliveryChallanFormValues>,
): string {
  const order: (keyof DeliveryChallanFormValues)[] = [
    "challanDate",
    "challanType",
    "deliveryReason",
    "fromLocationName",
    "toLocationName",
    "consigneeName",
    "items",
  ];
  for (const key of order) {
    const e = errors[key];
    if (e && typeof e === "object" && "message" in e && e.message) {
      return String(e.message);
    }
  }
  if (errors.items && Array.isArray(errors.items)) {
    for (const row of errors.items) {
      if (!row || typeof row !== "object") continue;
      const r = row as Record<string, { message?: string }>;
      for (const k of Object.keys(r)) {
        if (r[k]?.message) return String(r[k].message);
      }
    }
  }
  return "Please fix the highlighted fields";
}

/**
 * Delivery Challan form — aligned with backend:
 * - POST /create always persists as DRAFT
 * - POST /:id/issue transitions DRAFT → ISSUED
 * - PATCH /:id only allowed while status is DRAFT
 */
export function DeliveryChallanForm({
  mode,
  deliveryChallan,
  onSuccess,
  onCancel,
}: DeliveryChallanFormProps) {
  const [createChallan, { isLoading: isCreating }] =
    useCreateDeliveryChallanMutation();
  const [updateChallan, { isLoading: isUpdating }] =
    useUpdateDeliveryChallanMutation();
  const [issueChallan, { isLoading: isIssuing }] =
    useIssueDeliveryChallanMutation();

  const [submittingAction, setSubmittingAction] = useState<
    "draft" | "issue" | null
  >(null);

  const isSubmitting = isCreating || isUpdating || isIssuing;

  const isFinalized =
    mode === "edit" &&
    String(deliveryChallan?.status || "").toUpperCase() !== "DRAFT";

  // Source branch is filled by header via useBusinessDetails (branchCode).
  // Do not use useBusiness() here.
  const form = useForm<DeliveryChallanFormValues>({
    resolver: zodResolver(
      deliveryChallanCreateSchema,
    ) as unknown as Resolver<DeliveryChallanFormValues>,
    defaultValues:
      mode === "edit" && deliveryChallan
        ? mapDeliveryChallanToFormValues(deliveryChallan)
        : getDefaultDeliveryChallanValues(),
    mode: "onChange",
  });

  const { reset, setValue, control, handleSubmit } = form;

  const fromStateCode = useWatch({ control, name: "fromStateCode" });
  const toStateCode = useWatch({ control, name: "toStateCode" });
  const challanDate = useWatch({ control, name: "challanDate" });

  useEffect(() => {
    setValue("taxType", resolveTaxType(fromStateCode, toStateCode), {
      shouldDirty: false,
    });
  }, [fromStateCode, toStateCode, setValue]);

  useEffect(() => {
    if (challanDate) {
      setValue("financialYear", resolveFinancialYear(challanDate), {
        shouldDirty: false,
      });
    }
  }, [challanDate, setValue]);

  const handleReset = () => {
    if (mode === "edit" && deliveryChallan) {
      reset(mapDeliveryChallanToFormValues(deliveryChallan));
    } else {
      // Source branch re-fills from useBusinessDetails after reset (header effect)
      reset(getDefaultDeliveryChallanValues());
    }
  };

  /**
   * Persist form values.
   * @param andIssue - if true, after create/update call issue endpoint
   *
   * Body is always built and passed to RTK so the request (with JSON
   * payload) appears in the browser Network tab.
   */
  const persist = async (
    values: DeliveryChallanFormValues,
    andIssue: boolean,
  ) => {
    setSubmittingAction(andIssue ? "issue" : "draft");
    try {
      let challanId: string | undefined;
      let resultData: unknown;

      if (mode === "edit" && deliveryChallan?.id) {
        const body = sanitizeUpdatePayload(values);
        if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
          // eslint-disable-next-line no-console
          console.log("[DeliveryChallan] UPDATE payload:", body);
        }
        const res = await updateChallan({
          id: deliveryChallan.id,
          data: body,
        }).unwrap();
        challanId = deliveryChallan.id;
        resultData = res.data;
        if (!andIssue) {
          notify.success(res.message || "Delivery challan updated");
        }
      } else {
        let body: ReturnType<typeof sanitizeCreatePayload>;
        try {
          body = sanitizeCreatePayload(values);
        } catch (sanitizeErr: unknown) {
          notify.error(
            (sanitizeErr as Error)?.message ||
              "Invalid form data. Fill required fields and add items.",
          );
          return;
        }
        if (!body?.items?.length) {
          notify.error("Add at least one item with a name before saving.");
          return;
        }
        if (!body.challanNumber) {
          body = {
            ...body,
            challanNumber: `DC/${body.financialYear || "FY"}/${Date.now().toString().slice(-6)}`,
          };
        }
        if (!body.challanDate) {
          body = {
            ...body,
            challanDate: new Date().toISOString().slice(0, 10),
          };
        }
        if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
          // eslint-disable-next-line no-console
          console.log("[DeliveryChallan] CREATE payload:", body);
        }
        const res = await createChallan(body).unwrap();
        challanId = (res.data as { id?: string })?.id;
        resultData = res.data;
        if (!andIssue) {
          notify.success(res.message || "Delivery challan saved as draft");
        }
      }

      if (andIssue && challanId) {
        const issueRes = await issueChallan(challanId).unwrap();
        resultData = issueRes.data ?? resultData;
        notify.success(
          issueRes.message || "Delivery challan issued successfully",
        );
      }

      onSuccess?.(resultData as never);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        (err as { error?: string })?.error ||
        (err as Error)?.message ||
        (andIssue
          ? "Failed to issue delivery challan"
          : "Failed to save delivery challan");
      notify.error(String(msg));
      if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
        // eslint-disable-next-line no-console
        console.error("[DeliveryChallan] submit error:", err);
      }
    } finally {
      setSubmittingAction(null);
    }
  };

  const onInvalid = (errors: FieldErrors<DeliveryChallanFormValues>) => {
    const msg = firstErrorMessage(errors);
    notify.error(msg);
    if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
      // eslint-disable-next-line no-console
      console.warn("[DeliveryChallan] validation failed:", errors);
    }
  };

  const onSaveDraft = handleSubmit(
    (values) => persist(values, false),
    onInvalid,
  );
  const onSaveAndIssue = handleSubmit(
    (values) => persist(values, true),
    onInvalid,
  );

  return (
    <FormProvider {...form}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          // Default enter key → save as draft
          void onSaveDraft();
        }}
        className="flex w-full min-w-0 flex-col space-y-6 pb-10"
        noValidate
      >
        {isFinalized && (
          <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <span className="mt-0.5 text-base leading-none">🔒</span>
            <div>
              <p className="font-medium">Editing not permitted</p>
              <p className="mt-0.5 text-amber-800/90">
                This challan is already {deliveryChallan?.status}. Only DRAFT
                challans can be edited.
              </p>
            </div>
          </div>
        )}

        <fieldset disabled={!!isFinalized} className="min-w-0 space-y-5">
          <DeliveryChallanHeaderFields />

          <SalesSectionCard title="Items">
            <DeliveryChallanItemsSection embedded />
          </SalesSectionCard>

          <SalesSectionCard title="Remarks & terms">
            <DeliveryChallanRemarksTermsCard />
          </SalesSectionCard>
        </fieldset>

        <DeliveryChallanFormActions
          isSubmitting={isSubmitting}
          isFinalized={isFinalized}
          mode={mode}
          submittingAction={submittingAction}
          onCancel={onCancel}
          onReset={handleReset}
          onSaveDraft={onSaveDraft}
          onSaveAndIssue={onSaveAndIssue}
        />
      </form>
    </FormProvider>
  );
}
