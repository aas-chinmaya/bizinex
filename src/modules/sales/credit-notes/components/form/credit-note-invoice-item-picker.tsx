"use client";

import ItemSearchSelect, {
  type SelectedItem,
} from "@/modules/sales/shared/components/item-search-select";
import type { InvoiceLineOption } from "./credit-note-items-section";

export function CreditNoteInvoiceItemPicker({
  lines,
  value,
  onSelect,
  onOpenChange,
  isReturn = false,
}: {
  lines: InvoiceLineOption[];
  value?: string;
  onSelect: (line: InvoiceLineOption | null) => void;
  onOpenChange?: (open: boolean) => void;
  isReturn?: boolean;
}) {
  const options = lines.map((line): SelectedItem => ({
    id: line.salesInvoiceItemId,
    name: line.lineNumber + ". " + line.itemName,
    code: line.itemCode ?? "",
    type: line.classification === "SERVICES" ? "SERVICE" : "PRODUCT",
    description: line.description,
    hsnSacCode: line.hsnSacCode,
    unit: line.unit ?? "",
    rate: line.unitPrice,
    taxRate: line.gstRate,
    cgstRate: null,
    sgstRate: null,
    igstRate: null,
    utgstRate: null,
    cessRate: null,
    stock: line.quantity,
    batchNumber: line.batchNumber,
  }));

  return (
    <ItemSearchSelect
      localItems={options}
      value={options.find((option) => option.id === value)?.name}
      placeholder={
        isReturn ? "Find an eligible invoice item" : "Enter product name"
      }
      disabled={options.length === 0}
      showStock
      stockLabel={isReturn ? "Remaining" : "Invoiced"}
      onOpenChange={onOpenChange}
      onSelect={(item) =>
        onSelect(
          lines.find((line) => line.salesInvoiceItemId === item?.id) ?? null,
        )
      }
    />
  );
}
