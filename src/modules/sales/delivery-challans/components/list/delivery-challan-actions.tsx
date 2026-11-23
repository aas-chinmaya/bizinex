"use client";

import { useRouter } from "next/navigation";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";

type DeliveryChallanActionsProps = {
  id: string;
};

/** List page: view only (status actions live on view page). */
export default function DeliveryChallanActions({
  id,
}: DeliveryChallanActionsProps) {
  const router = useRouter();

  return (
    <div className="flex items-center justify-end">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="View delivery challan"
        title="View delivery challan"
        onClick={() => router.push(`/sales/delivery-challans/${id}`)}
        className="hover:bg-violet-50 hover:text-violet-600"
      >
        <Eye className="size-4" />
      </Button>
    </div>
  );
}
