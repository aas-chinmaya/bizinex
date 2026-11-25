"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useReturnPolicy } from "../hooks/useReturnPolicy";
import { useReturnPolicyForm } from "../hooks/useReturnPolicyForm";
import type { PolicySection, RuleKind } from "../types";
import { AddRulesDialog } from "./add-rules-dialog";
import { PolicyActions } from "./policy-actions";
import { PolicyDetails } from "./policy-details";
import { PolicyHeader } from "./policy-header";
import { PolicyNavigation } from "./policy-navigation";
import { PolicyOverview } from "./policy-overview";
import { RulesPanel } from "./rules-panel";

export default function ReturnPolicyPage() {

  const data = useReturnPolicy();
  const { canWrite, saving } = data;
  const form = useReturnPolicyForm(data);
  const [section, setSection] = useState<PolicySection>("defaults");
  const [addKind, setAddKind] = useState<RuleKind | null>(null);
  const [confirmation, setConfirmation] = useState<"discard" | "delete" | null>(null);
  const [invalidRule, setInvalidRule] = useState<{ itemId: string; attempt: number } | null>(null);

  const changeSection = (next: PolicySection) => {
    setInvalidRule(null);
    setSection(next);
  };

  return (
    <main className="w-full min-w-0 max-w-none space-y-3">
      {form.isForm ? (
        <form
          aria-label={form.creating ? "Create return policy" : "Edit return policy"}
          className="w-full min-w-0"
          noValidate
          aria-busy={saving}
          onSubmit={(event) => {
            event.preventDefault();
            if (saving || !canWrite || !form.matchesSavedPolicy || !form.dirty) return;
            void form.submit((kind, itemId) => {
              setSection(kind ?? "defaults");
              setInvalidRule((previous) => itemId ? { itemId, attempt: (previous?.attempt ?? 0) + 1 } : null);
            });
          }}
        >
          <fieldset disabled={saving} className="min-w-0">
            <legend className="sr-only">Return policy</legend>
            <Tabs value={section} onValueChange={changeSection} className="gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <PolicyNavigation counts={{ category: form.countFor("category"), product: form.countFor("product") }} />
                <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
                  {section !== "defaults" && (
                    <Button type="button" size="sm" variant="outline" onClick={() => setAddKind(section)} className="gap-1.5">
                      <Plus aria-hidden="true" className="size-3.5" />
                      {section === "category" ? "Add categories" : "Add products"}
                    </Button>
                  )}
                  <PolicyActions
                    creating={form.creating}
                    dirty={form.dirty}
                    saving={saving}
                    canSubmit={canWrite && form.matchesSavedPolicy}
                    onCancel={() => form.dirty ? setConfirmation("discard") : form.cancel()}
                  />
                </div>
              </div>
              <TabsContent value="defaults">
                <PolicyDetails
                  values={form.displayValues}
                  errors={form.errors}
                  showErrors={form.showErrors}
                  onChange={form.setValue}
                />
              </TabsContent>
              {(["category", "product"] as const).map((kind) => (
                <TabsContent key={kind} value={kind}>
                  <RulesPanel
                    key={section === kind ? invalidRule?.attempt ?? 0 : 0}
                    kind={kind}
                    rows={form.rowsFor(kind)}
                    invalidItemId={section === kind ? invalidRule?.itemId : undefined}
                    errors={form.errors}
                    showErrors={form.showErrors}
                    onPatch={(itemId, patch) => form.patchRule(kind, itemId, patch)}
                    onToggleRemove={(itemId) => form.toggleRemove(kind, itemId)}
                  />
                </TabsContent>
              ))}
            </Tabs>
          </fieldset>
        </form>
      ) : data.policy && (
        <>
          <PolicyHeader
            disabled={saving || !canWrite}
            onEdit={() => {
              changeSection("defaults");
              form.startEdit();
            }}
            onDelete={() => setConfirmation("delete")}
          />
          <PolicyOverview policy={data.policy} categoryRules={data.categoryRules} productRules={data.productRules} />
        </>
      )}
      {addKind && (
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
            changeSection("defaults");
            setConfirmation(null);
          }
        }}
        onCancel={() => setConfirmation(null)}
      />
    </main>
  );
}

