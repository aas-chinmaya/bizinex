import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { PurchaseEntry } from "../../types/purchase.types";
import { usePurchase } from "../../hooks/usePurchase";
import { usePurchaseForm } from "../../hooks/usePurchaseForm";
import { usePurchaseLookups } from "../../hooks/usePurchaseLookups";
import { formToPayload, validateForm } from "../../services/purchaseForm.service";
import { getErrorMessage } from "../../services/purchase.service";
import { exportPurchaseToExcel, importPurchaseFromExcel } from "../../services/purchaseExcel.service";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import CreateVendorWrapper from "@/modules/vendor/components/create/CreateVendorWrapper";
import type { LookupOption } from "../../hooks/usePurchaseLookups";
import { formatMoney } from "../../utils/format";
import { ui } from "../../utils/ui";
import PurchaseForm from "./PurchaseForm";

interface Props {
  /** Pass an entry to edit it; leave out to create a new one. */
  entry?: PurchaseEntry | null;
  onSaved?: (entry: PurchaseEntry) => void;
  onCancel?: () => void;
}

type Notice = { kind: "ok" | "error"; text: string } | null;

/** Excel bar + form + a save bar that stays on screen. Used for "new entry" and "edit". */
export default function PurchaseEditor({ entry, onSaved, onCancel }: Props) {
  const router = useRouter();
  const isEdit = Boolean(entry);
  const form = usePurchaseForm(entry);
  const lookups = usePurchaseLookups();
  const { saving, createEntry, updateEntry } = usePurchase();

  const fileRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState<Notice>(null);
  const [savedEntryForBinAssignment, setSavedEntryForBinAssignment] = useState<PurchaseEntry | null>(null);
  const [vendorDialogOpen, setVendorDialogOpen] = useState(false);
  const [createdVendor, setCreatedVendor] = useState<LookupOption | null>(null);
  const formLookups = createdVendor
    ? {
        ...lookups,
        vendors: [
          ...lookups.vendors.filter((vendor) => vendor.value !== createdVendor.value),
          createdVendor,
        ],
      }
    : lookups;

  const handleVendorCreated = (vendor: LookupOption) => {
    setCreatedVendor(vendor);
    form.setHeader("vendorId", vendor.value);
    setVendorDialogOpen(false);
  };

  const handleVendorSaved = (vendor: LookupOption) => {
    setCreatedVendor(vendor);
    form.setHeader("vendorId", vendor.value);
  };

  const handleExport = () => {
    const name = form.values.header.invoiceNumber?.trim() || "draft";
    exportPurchaseToExcel(form.values, `purchase-entry-${name}`, { includeBinLocation: isEdit });
    setNotice({
      kind: "ok",
      text: "Excel template downloaded with invoice and item fields together on the Purchase Entry tab. Fill the item section one item per row, then import the workbook.",
    });
  };

  const handleImport = async (file?: File) => {
    if (!file) return;
    setErrors([]);
    try {
      const { values, itemCount } = await importPurchaseFromExcel(file, {
        includeBinLocation: isEdit,
      });
      const resolvedValues = lookups.resolveImportedValues(values);
      if (isEdit && entry) {
        resolvedValues.items = resolvedValues.items.map((row, index) => {
          const id = entry.items[index]?.id;
          return id ? { ...row, id } : row;
        });
      }
      form.replace(resolvedValues);
      setNotice({
        kind: "ok",
        text: `Loaded ${itemCount} ${itemCount === 1 ? "item" : "items"} from ${file.name}. Check the data, then ${isEdit ? "save changes" : "save the entry"}.`,
      });
    } catch (e) {
      setNotice({ kind: "error", text: getErrorMessage(e) });
    } finally {
      if (fileRef.current) fileRef.current.value = ""; // allow re-importing the same file
    }
  };

  const handleSave = async () => {
    const resolvedValues = lookups.resolveImportedValues(form.values);
    const problems = validateForm(resolvedValues);
    setErrors(problems);
    if (problems.length) {
      setNotice(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    try {
      const payload = formToPayload(resolvedValues);
      const saved = isEdit && entry ? await updateEntry(entry.id, payload) : await createEntry(payload);
      if (isEdit) {
        setNotice({ kind: "ok", text: "Changes saved." });
        onSaved?.(saved);
      } else {
        setSavedEntryForBinAssignment(saved);
      }
    } catch (e) {
      setNotice({ kind: "error", text: getErrorMessage(e) });
    }
  };

  const finishWithoutBinAssignment = () => {
    if (!savedEntryForBinAssignment) return;
    const saved = savedEntryForBinAssignment;
    setSavedEntryForBinAssignment(null);
    form.clear();
    setNotice({ kind: "ok", text: "Purchase entry saved." });
    onSaved?.(saved);
  };

  const goToBinAssignment = () => {
    if (!savedEntryForBinAssignment) return;
    const saved = savedEntryForBinAssignment;
    setSavedEntryForBinAssignment(null);
    form.clear();
    router.push(`/purchase/rack-allocation?purchaseEntryId=${encodeURIComponent(saved.id)}`);
    onSaved?.(saved);
  };

  const handleReset = () => {
    if (isEdit) form.reset();
    else form.clear();
    setErrors([]);
    setNotice(null);
  };

  const h = form.computed.header;

  return (
    <div>
      {/* Excel shortcut */}
      <div className="mb-5 flex flex-col gap-3 rounded-xl border border-dashed border-slate-300 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">
          <strong className="font-semibold text-slate-900">Prefer Excel?</strong> Export the template to get invoice and
          item fields on the same sheet, fill it in, then import it to fill this form.
        </p>
        <div className="flex gap-2">
          <button type="button" className={ui.btn} onClick={handleExport}>
            Export Excel
          </button>
          <button
            type="button"
            className={ui.btn}
            onClick={() => fileRef.current?.click()}
            disabled={lookups.loading}
            title={lookups.loading ? "Loading purchase choices…" : undefined}
          >
            {lookups.loading ? "Loading choices…" : "Import Excel"}
          </button>
          <input ref={fileRef} type="file" accept=".xlsx,.xls" hidden onChange={(e) => handleImport(e.target.files?.[0])} />
        </div>
      </div>

      {notice && (
        <div className={notice.kind === "ok" ? ui.noticeOk : ui.noticeError} role={notice.kind === "error" ? "alert" : "status"}>
          {notice.text}
        </div>
      )}
      {savedEntryForBinAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" role="presentation">
          <section
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="assign-bin-title"
          >
            <h2 id="assign-bin-title" className="text-lg font-semibold text-slate-900">
              Add bin locations?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              The purchase entry is saved. Would you like to assign bin locations now?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" className={ui.btn} onClick={finishWithoutBinAssignment}>
                Not now
              </button>
              <button type="button" className={ui.btnPrimary} onClick={goToBinAssignment}>
                Assign bin locations
              </button>
            </div>
          </section>
        </div>
      )}
      {lookups.error && (
        <div className={ui.noticeError} role="alert">
          {lookups.error} You can still enter custom values in the editable fields.
        </div>
      )}
      {errors.length > 0 && (
        <div className={ui.noticeError} role="alert">
          <strong>Fix these before saving:</strong>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-5">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      <PurchaseForm
        form={form}
        lookups={formLookups}
        isEdit={isEdit}
        onAddVendor={() => setVendorDialogOpen(true)}
      />

      <Dialog open={vendorDialogOpen} onOpenChange={setVendorDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add vendor</DialogTitle>
            <DialogDescription>Create a vendor without leaving this purchase form.</DialogDescription>
          </DialogHeader>
          <CreateVendorWrapper
            onCancel={() => setVendorDialogOpen(false)}
            onVendorSaved={handleVendorSaved}
            onCreated={handleVendorCreated}
          />
        </DialogContent>
      </Dialog>

      {/* Save bar: always visible */}
      <div className="sticky bottom-4 z-20 mt-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-6 text-sm">
          <div>
            <span className="block text-xs text-slate-500">Grand total</span>
            <strong className="tabular-nums text-slate-900">{formatMoney(h.grandTotal || null)}</strong>
          </div>
          <div>
            <span className="block text-xs text-slate-500">Balance due</span>
            <strong className="tabular-nums text-primary">{formatMoney(h.balanceAmount || null)}</strong>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {onCancel && (
            <button type="button" className={ui.btn} onClick={onCancel}>
              Cancel
            </button>
          )}
          <button type="button" className={ui.btn} onClick={handleReset}>
            {isEdit ? "Undo changes" : "Clear form"}
          </button>
          <button type="button" className={ui.btnPrimary} onClick={handleSave} disabled={saving}>
            {saving ? "Saving…" : isEdit ? "Save changes" : "Save entry"}
          </button>
        </div>
      </div>
    </div>
  );
}
