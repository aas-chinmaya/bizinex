import { useCallback, useMemo, useState } from "react";
import type { PurchaseEntry, PurchaseFormValues } from "../types/purchase.types";
import {
  emptyForm,
  emptyItem,
  entryToForm,
  formToPayload,
  validateForm,
  withComputed,
} from "../services/purchaseForm.service";

/** Local state for the entry/edit form. Pass an entry to edit it. */
export const usePurchaseForm = (entry?: PurchaseEntry | null) => {
  const [values, setValues] = useState<PurchaseFormValues>(() =>
    entry ? entryToForm(entry) : emptyForm()
  );

  // Same data with totals/line totals calculated
  const computed = useMemo(() => withComputed(values), [values]);

  const setHeader = useCallback((key: string, value: string) => {
    setValues((v) => ({ ...v, header: { ...v.header, [key]: value } }));
  }, []);

  const setItem = useCallback((index: number, key: string, value: string) => {
    setValues((v) => ({
      ...v,
      items: v.items.map((row, i) => (i === index ? { ...row, [key]: value } : row)),
    }));
  }, []);

  const addItem = useCallback(() => {
    setValues((v) => ({ ...v, items: [...v.items, emptyItem()] }));
  }, []);

  const duplicateItem = useCallback((index: number) => {
    setValues((v) => {
      // keep the data, give it a new key, clear the unique serial number
      const fields = { ...v.items[index] };
      delete fields.id;
      const copy = { ...fields, _key: emptyItem()._key, serialNo: "" };
      const items = [...v.items];
      items.splice(index + 1, 0, copy);
      return { ...v, items };
    });
  }, []);

  const removeItem = useCallback((index: number) => {
    setValues((v) => {
      const items = v.items.filter((_, i) => i !== index);
      return { ...v, items: items.length ? items : [emptyItem()] };
    });
  }, []);

  const replace = useCallback((next: PurchaseFormValues) => setValues(next), []);
  const reset = useCallback(
    () => setValues(entry ? entryToForm(entry) : emptyForm()),
    [entry]
  );
  const clear = useCallback(() => setValues(emptyForm()), []);

  const validate = useCallback(() => validateForm(values), [values]);
  const toPayload = useCallback(() => formToPayload(values), [values]);

  return {
    values,
    computed,
    setHeader,
    setItem,
    addItem,
    duplicateItem,
    removeItem,
    replace,
    reset,
    clear,
    validate,
    toPayload,
  };
};

export type PurchaseFormApi = ReturnType<typeof usePurchaseForm>;
