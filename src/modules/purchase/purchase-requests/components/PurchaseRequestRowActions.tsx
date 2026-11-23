  import Link from "next/link";
  import { Eye, Pencil, Send, Trash } from "lucide-react";

  import { Button } from "@/components/ui/button";
  import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
  } from "@/components/ui/tooltip";
  import type { PurchaseRequest } from "../types/purchaseRequest.types";

  interface Props {
    request: PurchaseRequest;
    isBusy: boolean;
    onSubmit: (id: string) => void;
    onCancel: (request: PurchaseRequest) => void;
  }

  export default function PurchaseRequestRowActions({
    request,
    isBusy,
    onSubmit,
    onCancel,
  }: Props) {
    const isDraft = request.status === "DRAFT";
    const canCancel = ["DRAFT", "PENDING_APPROVAL", "REJECTED"].includes(
      request.status
    );

    return (
      <div className="flex flex-wrap items-center gap-3">
        <Tooltip>
          <TooltipTrigger
            render={
              <Link
                href={
                  isDraft
                    ? `/purchase/purchase-requests/edit?id=${request.id}`
                    : `/purchase/purchase-requests/view?id=${request.id}`
                }
                aria-label={isDraft ? "Edit" : "View"}
                className="inline-flex items-center text-primary hover:text-muted"
              />
            }
          >
            {isDraft ? (
              <Pencil className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </TooltipTrigger>
          <TooltipContent>{isDraft ? "Edit" : "View"}</TooltipContent>
        </Tooltip>

        {isDraft && (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isBusy}
                  aria-label="Request approval"
                  onClick={() => onSubmit(request.id)}
                  className="h-auto p-0 text-primary hover:text-muted"
                />
              }
            >
              <Send className="h-4 w-4" />
            </TooltipTrigger>
            <TooltipContent>Request approval</TooltipContent>
          </Tooltip>
        )}

        {canCancel && (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isBusy}
                  aria-label="Cancel request"
                  onClick={() => onCancel(request)}
                  className="h-auto p-0 text-primary hover:text-muted"
                />
              }
            >
              <Trash className="h-4 w-4" />
            </TooltipTrigger>
            <TooltipContent>Cancel request</TooltipContent>
          </Tooltip>
        )}
      </div>
    );
  }