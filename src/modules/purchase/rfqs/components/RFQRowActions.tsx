"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Eye, LoaderCircle, Trash } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import {  
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { useLazyGetRFQByIdQuery } from "@/modules/purchase/rfqs/services/rfqApi";
import { generateRFQPdf } from "@/modules/purchase/rfqs/utils/generateRFQPdf";
import type { RFQStatus } from "../types/rfq.types";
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
  rfq: {
    id: string;
    rfqNumber: string;
    rfqStatus: RFQStatus;
  };
  isBusy: boolean;
  onCancel: (id: string, rfqNumber: string) => void;
}

export default function RFQRowActions({
  rfq,
  isBusy,
  onCancel,
}: Props) {
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [downloadError, setDownloadError] = useState("");
   const { businesses } = useBusinessesByUser();

  const [getRFQById, { isFetching: isDownloading }] =
    useLazyGetRFQByIdQuery();

  const canCancel =
    rfq.rfqStatus !== "CANCELLED" && rfq.rfqStatus !== "CLOSED";

  const handleConfirmCancel = () => {
    onCancel(rfq.id, rfq.rfqNumber);
    setIsCancelModalOpen(false);
  };

  const handleDownloadPdf = async () => {
  setDownloadError("");

  try {
    const response = await getRFQById(rfq.id).unwrap();

    if (!response.data) {
      throw new Error("RFQ details were not returned by the server.");
    }

    const rfqData = response.data;

    const business = (businesses as Business[]).find(
      (item) => item.tenantId === rfqData.tenantId
    );

    const logoDataUrl = await imageUrlToDataUrl(business?.logo);

    generateRFQPdf(rfqData, logoDataUrl);
  } catch (error) {
    setDownloadError(
      error instanceof Error
        ? error.message
        : "Unable to download the RFQ PDF."
    );
  }
};


  return (
    <div className="flex flex-wrap items-center gap-3">
      <Tooltip>
        <TooltipTrigger
          render={
            <Link
              href={`/purchase/rfqs/view?id=${rfq.id}`}
              aria-label="View RFQ"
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
              aria-label="Download RFQ PDF"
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
        <TooltipContent>Download RFQ PDF</TooltipContent>
      </Tooltip>

      {canCancel && (
        <>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isBusy}
                  aria-label="Cancel RFQ"
                  onClick={() => setIsCancelModalOpen(true)}
                  className="h-auto p-0 text-primary hover:text-muted"
                />
              }
            >
              <Trash className="h-4 w-4" />
            </TooltipTrigger>
            <TooltipContent>Cancel RFQ</TooltipContent>
          </Tooltip>

          <Modal
            open={isCancelModalOpen}
            onOpenChange={setIsCancelModalOpen}
          >
            <ModalContent>
              <ModalHeader>
                <ModalTitle>Cancel {rfq.rfqNumber}?</ModalTitle>
              </ModalHeader>

              <ModalBody>
                <p className="text-sm text-gray-700">
                  This action cannot be undone. Vendors who were already
                  invited will not be notified automatically.
                </p>
              </ModalBody>

              <ModalFooter>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  disabled={isBusy}
                  onClick={handleConfirmCancel}
                >
                  {isBusy ? "Cancelling..." : "Cancel RFQ"}
                </Button>
              </ModalFooter>
            </ModalContent>
          </Modal>
        </>
      )}

      {downloadError && (
        <div
          role="alert"
          className="basis-full whitespace-pre-line text-xs text-red-600">
          {downloadError}
        </div>
      )}
    </div>
  );
}
