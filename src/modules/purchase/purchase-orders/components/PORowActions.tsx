"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Eye, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { useLazyGetPurchaseOrderByIdQuery } from "@/modules/purchase/purchase-orders/services/Purchaseorderapi";
import { generatePOPdf } from "@/modules/purchase/purchase-orders/utils/generatePOPdf";
import { useBusinessesByUser } from "@/modules/business/hooks/useBusinessesByUser";
import { imageUrlToDataUrl } from "@/modules/purchase/rfqs/utils/imageToDataUrl";

interface Business {
  id: string;
  tenantId: string;
  displayName?: string;
  tradeName?: string;
  logo?: string | null;
}

interface Props {
  po: {
    id: string;
    poNumber: string;
  };
}

export default function PORowActions({ po }: Props) {
  const [downloadError, setDownloadError] = useState("");
  const { businesses } = useBusinessesByUser();

  const [getPOById, { isFetching: isDownloading }] =
    useLazyGetPurchaseOrderByIdQuery();

  const handleDownloadPdf = async () => {
    setDownloadError("");

    try {
      const response = await getPOById(po.id).unwrap();

      if (!response.data) {
        throw new Error("Purchase order details were not returned by the server.");
      }

      const poData = response.data;

      const business = (businesses as Business[]).find(
        (item) => item.tenantId === poData.tenantId
      );

      const logoDataUrl = await imageUrlToDataUrl(business?.logo);

      generatePOPdf(poData, logoDataUrl);
    } catch (error) {
      setDownloadError(
        error instanceof Error
          ? error.message
          : "Unable to download the PO PDF."
      );
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Tooltip>
        <TooltipTrigger
          render={
            <Link
              href={`/purchase/purchase-orders/view?id=${po.id}`}
              aria-label="View purchase order"
              className="inline-flex items-center text-primary hover:text-muted"
            />
          }
        >
          <Eye className="h-4 w-4" />
        </TooltipTrigger>
        <TooltipContent>View</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label="Download PO PDF"
              disabled={isDownloading}
              onClick={() => void handleDownloadPdf()}
              className="h-auto p-0 text-primary hover:text-muted"
            />
          }
        >
          {isDownloading ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
        </TooltipTrigger>
        <TooltipContent>Download PO PDF</TooltipContent>
      </Tooltip>

      {downloadError && (
        <div
          role="alert"
          className="basis-full whitespace-pre-line text-xs text-red-600"
        >
          {downloadError}
        </div>
      )}
    </div>
  );
}