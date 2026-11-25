"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SalesSectionCard } from "@/modules/sales/shared/components/ui/sales-table";
import { Button } from "@/components/ui/button";
import type { RuleKind, RulePatch, WorkRule } from "../types";
import { RuleRow } from "./rule-row";

const PAGE_SIZE = 8;

interface Props {
  kind: RuleKind;
  rows: WorkRule[];
  invalidItemId?: string;

  errors: Record<string, string>;
  showErrors: boolean;

  onPatch: (itemId: string, patch: RulePatch) => void;
  onToggleRemove: (itemId: string) => void;
}

export function RulesPanel({ kind, rows, invalidItemId, errors, showErrors, onPatch, onToggleRemove }: Props) {
  const [page, setPage] = useState(() => {
    const index = rows.findIndex((rule) => rule.base.itemId === invalidItemId);
    return index < 0 ? 1 : Math.floor(index / PAGE_SIZE) + 1;
  });
  const categories = kind === "category";
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  return (
    <SalesSectionCard title={categories ? "Category rules" : "Product rules"}>
      {rows.length === 0 ? (
        <p className="px-2 py-3 text-center text-sm text-slate-500">{categories ? "No category rules" : "No product rules"}</p>
      ) : (
        <>
          <ul className="divide-y divide-slate-100">
            {rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE).map((rule) => (
              <RuleRow
                key={rule.base.itemId}
                rule={rule}

                error={showErrors ? errors[kind + ":" + rule.base.itemId] : undefined}
                onPatch={onPatch}
                onToggleRemove={onToggleRemove}
              />
            ))}
          </ul>
          {totalPages > 1 && (
            <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-100 pt-2">
              <Button type="button" size="sm" variant="ghost" aria-label="Previous page" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>
                <ChevronLeft aria-hidden="true" className="size-4" />
              </Button>
              <span className="text-xs tabular-nums text-slate-600">{currentPage} / {totalPages}</span>
              <Button type="button" size="sm" variant="ghost" aria-label="Next page" disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)}>
                <ChevronRight aria-hidden="true" className="size-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </SalesSectionCard>
  );
}




