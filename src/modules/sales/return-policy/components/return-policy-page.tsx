"use client";
import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardFooter } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useReturnPolicy } from "../hooks/useReturnPolicy";
import { useReturnPolicyForm } from "../hooks/useReturnPolicyForm";
import type { RuleKind } from "../types";
import { AddRulesDialog } from "./add-rules-dialog";
import { PolicyActions } from "./policy-actions";
import { PolicyDetails } from "./policy-details";
import { PolicyViewActions } from "./policy-view-actions";
import { PolicyOverview } from "./policy-overview";
import { RulesPanel } from "./rules-panel";

export default function ReturnPolicyPage() {
  const data = useReturnPolicy();
  const { canWrite, policy, saving } = data;
  const form = useReturnPolicyForm(data);
  const sectionId = useId();
  const [addKind, setAddKind] = useState<RuleKind | null>(null);
  const [confirmation, setConfirmation] = useState<"discard" | "delete" | null>(null);
  const [invalidRule, setInvalidRule] = useState<{ kind: RuleKind; itemId: string; attempt: number } | null>(null);

  return (
    <main className="w-full min-w-0 space-y-3">
      <Card className="w-full min-w-0 rounded-lg border-gray-200 bg-surface shadow-none">
        <form
          aria-label="Return policy"
          className="min-w-0"
          noValidate
          aria-busy={saving}
          onSubmit={(event) => {
            event.preventDefault();
            if (!form.isForm || saving || !canWrite || !form.matchesSavedPolicy || !form.dirty) return;
            void form.submit((kind, itemId) => {
              setInvalidRule((previous) => kind && itemId
                ? { kind, itemId, attempt: (previous?.attempt ?? 0) + 1 }
                : null);
              document.getElementById(sectionId + "-" + (kind ?? "defaults"))?.scrollIntoView({ block: "nearest" });
            });
          }}
        >
          <fieldset disabled={saving} className="min-w-0">
            <legend className="sr-only">Return policy</legend>
            <div id={sectionId + "-defaults"} className="scroll-mt-4 p-3 sm:p-4">
              {form.isForm || !policy ? (
                <PolicyDetails
                  values={form.displayValues}
                  errors={form.errors}
                  showErrors={form.showErrors}
                  onChange={form.setValue}
                />
              ) : <PolicyOverview policy={policy} />}
            </div>

            {(["category", "product"] as const).map((kind) => {
              const invalid = invalidRule?.kind === kind ? invalidRule : null;
              return (
                <div key={kind} id={sectionId + "-" + kind} className="grid scroll-mt-4 gap-2 border-t border-gray-200 p-3 sm:p-4">
                  <RulesPanel
                    key={invalid?.attempt ?? 0}
                    kind={kind}
                    rows={form.rowsFor(kind)}
                    invalidItemId={invalid?.itemId}
                    editing={form.isForm ? {
                      errors: form.showErrors ? form.errors : {},
                      onPatch: (itemId, patch) => form.patchRule(kind, itemId, patch),
                      onToggleRemove: (itemId) => form.toggleRemove(kind, itemId),
                    } : undefined}
                  />
                  {form.isForm && (
                    <div className="flex justify-end">
                      <Button type="button" size="sm" variant="outline" onClick={() => setAddKind(kind)} className="gap-1.5">
                        <Plus aria-hidden="true" className="size-3.5" />
                        {kind === "category" ? "Add categories" : "Add products"}
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
            <CardFooter className="flex flex-wrap items-center justify-end gap-2 border-gray-200 px-3 py-2">
              {form.isForm ? (
                <PolicyActions
                  creating={form.creating}
                  dirty={form.dirty}
                  saving={saving}
                  canSubmit={canWrite && form.matchesSavedPolicy}
                  onCancel={() => form.dirty ? setConfirmation("discard") : form.cancel()}
                />
              ) : (
                <PolicyViewActions
                  disabled={!canWrite}
                  onEdit={form.startEdit}
                  onDelete={() => setConfirmation("delete")}
                />
              )}
            </CardFooter>
          </fieldset>
        </form>
      </Card>
      {form.isForm && addKind && (
        <AddRulesDialog
          kind={addKind}
          existingIds={form.rowsFor(addKind).map((rule) => rule.base.itemId)}
          onClose={() => setAddKind(null)}
          onAdd={(items, allowed, days) => form.addRules(addKind, items, allowed, days)}
        />
      )}
      <ConfirmDialog
        open={confirmation === "discard"}
        title="Discard changes?"
        description="Your unsaved policy and rule changes will be lost."
        confirmLabel="Discard changes"
        onConfirm={() => {
          form.cancel();
          setConfirmation(null);
        }}
        onCancel={() => setConfirmation(null)}
      />
      <ConfirmDialog
        open={confirmation === "delete"}
        title="Delete return policy?"
        description="This permanently removes the policy and its category and product rules."
        confirmLabel="Delete policy"
        loading={saving}
        onConfirm={async () => {
          if (await data.remove()) {
            form.reset();
            setInvalidRule(null);
            setConfirmation(null);
          }
        }}
        onCancel={() => setConfirmation(null)}
      />
    </main>
  );
}

