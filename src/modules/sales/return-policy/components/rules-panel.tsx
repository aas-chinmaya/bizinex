"use client";

import { useRef, useState } from "react";
import { Boxes, ChevronLeft, ChevronRight, Layers, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { RuleKind, RulePatch, WorkRule } from "../types";
import { SavedRuleRow } from "./policy-overview";
import { RuleRow } from "./rule-row";

const PAGE_SIZE = 20;

interface Props {
  kind: RuleKind;
  rows: WorkRule[];
  invalidItemId?: string;
  editing?: {
    errors: Record<string, string>;
    onPatch: (itemId: string, patch: RulePatch) => void;
    onToggleRemove: (itemId: string) => void;
  };
}

export function RulesPanel({ kind, rows, invalidItemId, editing }: Props) {
  const [page, setPage] = useState(() => {
    const index = rows.findIndex((rule) => rule.base.itemId === invalidItemId);
    return index < 0 ? 1 : Math.floor(index / PAGE_SIZE) + 1;
  });
  const [search, setSearch] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const categories = kind === "category";
  const title = categories ? "Category rules" : "Product rules";
  const Icon = categories ? Layers : Boxes;
  const query = search.trim().toLowerCase();
  const matches = query
    ? rows.filter(({ base }) => [base.name, base.sku].some((value) => value.toLowerCase().includes(query)))
    : rows;
  const totalPages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const end = Math.min(start + PAGE_SIZE, matches.length);

  const changeSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <section aria-label={title} className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-md bg-secondary text-primary">
            <Icon aria-hidden="true" className="size-4" />
          </span>
          <h2 className="text-sm font-semibold text-text">{title}</h2>
          <span className="rounded-md bg-background px-1.5 py-0.5 text-xs font-medium tabular-nums text-muted">
            <span className="sr-only">Total rules: </span>{rows.length}
          </span>
        </div>
        {rows.length > 0 && (
          <div className="relative w-full sm:w-64">
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted" />
            <Input
              ref={searchInput}
              type="text"
              aria-label={categories ? "Search category rules" : "Search product rules"}
              placeholder={categories ? "Search categories" : "Search name or SKU"}
              value={search}
              onChange={(event) => changeSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.preventDefault();
              }}
              className="h-9 bg-surface pr-9 pl-8 text-sm"
            />
            {search && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={categories ? "Clear category search" : "Clear product search"}
                className="absolute top-1/2 right-1 size-7 -translate-y-1/2 px-0"
                onClick={() => {
                  changeSearch("");
                  searchInput.current?.focus();
                }}
              >
                <X aria-hidden="true" className="size-3.5" />
              </Button>
            )}
          </div>
        )}
      </div>

      {matches.length === 0 ? (
        <p role="status" className="rounded-md bg-background px-3 py-2 text-sm text-muted">
          {rows.length ? "No matching rules." : categories ? "No category rules." : "No product rules."}
        </p>
      ) : (
        <>
          <ul className="divide-y divide-gray-100">
            {matches.slice(start, end).map((rule) => editing ? (
              <RuleRow
                key={rule.base.itemId}
                kind={kind}
                rule={rule}
                error={editing.errors[kind + ":" + rule.base.itemId]}
                onPatch={editing.onPatch}
                onToggleRemove={editing.onToggleRemove}
              />
            ) : (
              <SavedRuleRow key={rule.base.itemId} kind={kind} rule={rule.base} />
            ))}
          </ul>
          {(totalPages > 1 || query) && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-2">
              <p role="status" className="text-xs tabular-nums text-muted">
                {start + 1}–{end} of {matches.length}{query ? " matching" : ""} rules
              </p>
              {totalPages > 1 && (
                <nav aria-label={title + " pagination"} className="flex items-center gap-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="size-8 px-0"
                    aria-label={categories ? "Previous category page" : "Previous product page"}
                    disabled={currentPage === 1}
                    onClick={() => setPage(currentPage - 1)}
                  >
                    <ChevronLeft aria-hidden="true" className="size-4" />
                  </Button>
                  <span className="px-1 text-xs tabular-nums text-muted">Page {currentPage} of {totalPages}</span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="size-8 px-0"
                    aria-label={categories ? "Next category page" : "Next product page"}
                    disabled={currentPage === totalPages}
                    onClick={() => setPage(currentPage + 1)}
                  >
                    <ChevronRight aria-hidden="true" className="size-4" />
                  </Button>
                </nav>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
