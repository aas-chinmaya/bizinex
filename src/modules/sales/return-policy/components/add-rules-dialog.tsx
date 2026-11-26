"use client";

import { useState } from "react";
import { Boxes, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { PickedItem, RuleKind } from "../types";
import { parseDays } from "../utils/parse-days";
import { ItemPicker } from "./item-picker";
import { RuleConditions } from "./rule-conditions";

interface Props {
  kind: RuleKind;
  existingIds: string[];
  onClose: () => void;
  onAdd: (items: PickedItem[], isReturnable: boolean, days: number | null) => void;
}

export function AddRulesDialog({ kind, existingIds, onClose, onAdd }: Props) {
  const Icon = kind === "category" ? Layers : Boxes;
  const label = kind === "category" ? "categories" : "products";
  const [selected, setSelected] = useState<Map<string, PickedItem>>(new Map());
  const [isReturnable, setIsReturnable] = useState(true);
  const [days, setDays] = useState("7");
  const [submitted, setSubmitted] = useState(false);
  const period = isReturnable ? parseDays(days) : null;

  const toggle = (item: PickedItem) => {
    setSelected((previous) => {
      const next = new Map(previous);
      if (next.has(item.itemId)) next.delete(item.itemId);
      else next.set(item.itemId, item);
      return next;
    });
  };

  const handleAdd = () => {
    setSubmitted(true);
    if (!selected.size || period === undefined) return;
    onAdd(Array.from(selected.values()), isReturnable, period);
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[94dvh] w-[calc(100%-1rem)] max-w-none flex-col overflow-hidden rounded-lg bg-surface p-0 text-text sm:max-h-[90dvh] sm:w-[min(68rem,calc(100%-3rem))]">
        <DialogHeader className="mb-0 shrink-0 border-b border-gray-200 px-4 py-3 pr-10 text-left">
          <DialogTitle className="flex items-center gap-2 text-base">
            <Icon aria-hidden="true" className="size-4 text-primary" /> Add {label}
          </DialogTitle>
          <DialogDescription>Select items and set their return rule.</DialogDescription>
        </DialogHeader>
        <form className="flex min-h-0 flex-col" noValidate onSubmit={(event) => { event.preventDefault(); handleAdd(); }}>
          <div className="grid min-h-0 gap-4 overflow-y-auto p-4 lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-start lg:p-5">
            <div className="min-w-0">
              <ItemPicker kind={kind} selected={selected} disabledIds={existingIds} onToggle={toggle} />
            </div>
            <div className="min-w-0 space-y-3">
              <div className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 bg-secondary px-3 py-2 text-sm text-blue-900">
                <span className="font-medium">Selected {label}</span>
                <span role="status" className="font-semibold tabular-nums">{selected.size}</span>
              </div>
              <RuleConditions
                isReturnable={isReturnable}
                days={days}
                error={submitted && period === undefined ? "Enter a whole number of days (0 or more)." : undefined}
                onEligibilityChange={setIsReturnable}
                onDaysChange={setDays}
              />
            </div>
          </div>
          <DialogFooter className="mt-0 shrink-0 flex-wrap items-center gap-2 border-t border-gray-200 bg-background px-4 py-2.5">
            <Button type="button" size="sm" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" size="sm" disabled={selected.size === 0}>Add to policy</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

