"use client";

import { useState } from "react";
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
      <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] gap-0 overflow-y-auto rounded-lg p-0 sm:max-w-xl">
        <DialogHeader className="border-b border-slate-200 bg-slate-50 px-4 py-3 pr-10 text-left">
          <DialogTitle className="text-base text-slate-900">Add {label}</DialogTitle>
          <DialogDescription>Search the catalog, select items, and apply a return rule to the selection.</DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={(event) => { event.preventDefault(); handleAdd(); }}>
          <div className="grid items-start gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_180px]">
            <div className="min-w-0 space-y-2">
              <ItemPicker kind={kind} selected={selected} disabledIds={existingIds} onToggle={toggle} />
              {submitted && selected.size === 0 && <p role="alert" className="text-sm text-red-700">Select at least one {kind}.</p>}
            </div>
            <RuleConditions
              isReturnable={isReturnable}
              days={days}
              error={submitted && period === undefined ? "Enter a whole number of days (0 or more)." : undefined}
              onEligibilityChange={setIsReturnable}
              onDaysChange={setDays}
            />
          </div>
          <DialogFooter className="items-center gap-2 border-t border-slate-200 bg-white px-4 py-2.5">
            <p role="status" className="text-sm text-slate-600 sm:mr-auto">{selected.size} selected</p>
            <Button type="button" size="sm" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" size="sm">Add to policy</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

