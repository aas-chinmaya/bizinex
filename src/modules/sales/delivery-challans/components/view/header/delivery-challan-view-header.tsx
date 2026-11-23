"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  Pencil,
  Printer,
  Send,
  PackageCheck,
  Loader2,
} from "lucide-react";
import { notify } from "@/lib/toast";
import {
  useIssueDeliveryChallanMutation,
  useReceiveDeliveryChallanMutation,
} from "../../../api/delivery-challan.api";
import type { DeliveryChallan } from "../../../types/delivery-challan.types";

const STATUS_VARIANT: Record<
  string,
  "default" | "secondary" | "destructive" | "outline" | "success" | "warning"
> = {
  DRAFT: "secondary",
  ISSUED: "default",
  IN_TRANSIT: "warning",
  RECEIVED: "success",
};

interface Props {
  challan: DeliveryChallan;
  onPrint?: () => void;
}

export function DeliveryChallanViewHeader({ challan, onPrint }: Props) {
  const router = useRouter();
  const status = String(challan.status || "DRAFT").toUpperCase();
  const canEdit = status === "DRAFT";
  const canIssue = status === "DRAFT";
  const canReceive = status === "ISSUED" || status === "IN_TRANSIT";

  const [issueChallan, { isLoading: isIssuing }] =
    useIssueDeliveryChallanMutation();
  const [receiveChallan, { isLoading: isReceiving }] =
    useReceiveDeliveryChallanMutation();

  const [showReceive, setShowReceive] = useState(false);
  const [receivedByName, setReceivedByName] = useState("");
  const [receivedByPhone, setReceivedByPhone] = useState("");
  const [receivedByDesignation, setReceivedByDesignation] = useState("");
  const [receiptRemarks, setReceiptRemarks] = useState("");

  const handleIssue = async () => {
    try {
      const res = await issueChallan(challan.id).unwrap();
      notify.success(res.message || "Delivery challan issued");
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        (err as Error)?.message ||
        "Failed to issue delivery challan";
      notify.error(msg);
    }
  };

  const handleReceive = async () => {
    if (!receivedByName.trim()) {
      notify.error("Received by name is required");
      return;
    }
    try {
      const res = await receiveChallan({
        id: challan.id,
        data: {
          receivedByName: receivedByName.trim(),
          receivedByPhone: receivedByPhone.trim() || undefined,
          receivedByDesignation: receivedByDesignation.trim() || undefined,
          receiptRemarks: receiptRemarks.trim() || undefined,
        },
      }).unwrap();
      notify.success(res.message || "Delivery challan received");
      setShowReceive(false);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        (err as Error)?.message ||
        "Failed to receive delivery challan";
      notify.error(msg);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => router.push("/sales/delivery-challans")}
            className="mt-0.5"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold text-slate-900">
                {challan.challanNumber || "Delivery challan"}
              </h1>
              <Badge variant={STATUS_VARIANT[status] || "outline"}>
                {status.replace(/_/g, " ")}
              </Badge>
            </div>
            <p className="mt-0.5 text-sm text-slate-500">
              {challan.challanType?.replace(/_/g, " ")} ·{" "}
              {challan.deliveryReason?.replace(/_/g, " ")} ·{" "}
              {challan.challanDate
                ? new Date(challan.challanDate).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "-"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onPrint && (
            <Button type="button" variant="outline" size="sm" onClick={onPrint}>
              <Printer className="mr-1.5 h-3.5 w-3.5" />
              Print
            </Button>
          )}
          {canEdit && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                router.push(`/sales/delivery-challans/${challan.id}/edit`)
              }
            >
              <Pencil className="mr-1.5 h-3.5 w-3.5" />
              Edit
            </Button>
          )}
          {canIssue && (
            <Button
              type="button"
              size="sm"
              disabled={isIssuing}
              onClick={handleIssue}
            >
              {isIssuing ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="mr-1.5 h-3.5 w-3.5" />
              )}
              Issue
            </Button>
          )}
          {canReceive && (
            <Button
              type="button"
              size="sm"
              variant="primary"
              disabled={isReceiving}
              onClick={() => setShowReceive((v) => !v)}
            >
              <PackageCheck className="mr-1.5 h-3.5 w-3.5" />
              Receive
            </Button>
          )}
        </div>
      </div>

      {showReceive && canReceive && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="mb-3 text-sm font-medium text-slate-800">
            Mark as received
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-slate-500">
                Received by name *
              </label>
              <Input
                value={receivedByName}
                onChange={(e) => setReceivedByName(e.target.value)}
                placeholder="Name"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-500">Phone</label>
              <Input
                value={receivedByPhone}
                onChange={(e) => setReceivedByPhone(e.target.value)}
                placeholder="Phone"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-500">
                Designation
              </label>
              <Input
                value={receivedByDesignation}
                onChange={(e) => setReceivedByDesignation(e.target.value)}
                placeholder="Designation"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1 block text-xs text-slate-500">
                Remarks
              </label>
              <Textarea
                value={receiptRemarks}
                onChange={(e) => setReceiptRemarks(e.target.value)}
                rows={2}
                placeholder="Optional remarks"
              />
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <Button
              type="button"
              size="sm"
              disabled={isReceiving}
              onClick={handleReceive}
            >
              {isReceiving ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : null}
              Confirm receive
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setShowReceive(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
