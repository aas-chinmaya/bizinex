import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getPageNumbers } from "@/modules/purchase/rfqs/components/rfq.utils";

interface Props {
  page: number;
  totalPages: number;
  total?: number;
  disabled?: boolean;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  page,
  totalPages,
  total,
  disabled,
  onPageChange,
}: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-gray-500">
      <p>
        Page {page} of {totalPages}
        {total !== undefined ? ` · ${total} total` : ""}
      </p>

      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label="Previous page"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1 || disabled}
          className="h-8 w-8 p-0"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        {getPageNumbers(page, totalPages).map((p, index) =>
          p === "..." ? (
            <span key={`ellipsis-${index}`} className="px-2 text-gray-400">
              …
            </span>
          ) : (
            <Button
              key={p}
              type="button"
              variant="outline"
              size="sm"
              aria-label={`Page ${p}`}
              aria-current={p === page ? "page" : undefined}
              onClick={() => onPageChange(p)}
              disabled={disabled}
              className={
                p === page
                  ? "h-8 min-w-8 border-primary bg-primary px-2 text-white hover:bg-primary hover:text-white"
                  : "h-8 min-w-8 px-2"
              }
            >
              {p}
            </Button>
          )
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label="Next page"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages || disabled}
          className="h-8 w-8 p-0"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
