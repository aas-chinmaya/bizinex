import * as XLSX from "xlsx";
import {
  HEADER_FIELDS,
  ITEM_FIELDS,
  type FieldDef,
  type FormRecord,
  type ItemFormRow,
  type PurchaseEntry,
  type PurchaseFormValues,
} from "../types/purchase.types";
import {
  emptyHeader,
  emptyItem,
  getSerialNumbers,
  isBlankItem,
  serializeSerialNumbers,
  withComputed,
} from "./purchaseForm.service";

const HEADER_SHEET = "Purchase";
const ITEMS_SHEET = "Items";
const ENTRY_HEADER_FIELDS = HEADER_FIELDS.filter((field) => !field.backendManaged);
const getEntryItemFields = (includeBinLocation: boolean) =>
  includeBinLocation
    ? ITEM_FIELDS
    : ITEM_FIELDS.filter((field) => field.key !== "binLocationId");

const norm = (s: string) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");

const download = (wb: XLSX.WorkBook, fileName: string) =>
  XLSX.writeFile(wb, fileName.endsWith(".xlsx") ? fileName : `${fileName}.xlsx`);

const sheetFromRows = (fields: readonly FieldDef[], rows: FormRecord[], extraFirst?: string[]) => {
  const labels = [...(extraFirst ?? []), ...fields.map((f) => f.label)];
  const aoa = [labels, ...rows.map((r) => [...(extraFirst ? [r.__ref ?? ""] : []), ...fields.map((f) => r[f.key] ?? "")])];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  if (labels.length > 0) {
    ws["!ref"] = XLSX.utils.encode_range({
      s: { r: 0, c: 0 },
      e: { r: Math.max(rows.length, 1), c: labels.length - 1 },
    });
  }
  ws["!cols"] = labels.map((l) => ({ wch: Math.max(14, l.length + 2) }));
  return ws;
};

const purchaseEntrySheet = (values: PurchaseFormValues, includeBinLocation: boolean) => {
  const computed = withComputed(values);
  const entryItemFields = getEntryItemFields(includeBinLocation);
  const itemRows = computed.items.filter((row) => !isBlankItem(row));
  const rows = [
    ["Purchase details"],
    ENTRY_HEADER_FIELDS.map((field) => field.label),
    ENTRY_HEADER_FIELDS.map((field) => computed.header[field.key] ?? ""),
    [],
    ["Purchase items (enter one item per row)"],
    entryItemFields.map((field) => field.label),
    ...(itemRows.length ? itemRows : [emptyItem()]).map((item) =>
      entryItemFields.map((field) =>
        field.key === "serialNo"
          ? getSerialNumbers(item.serialNo).join(", ")
          : item[field.key] ?? "",
      ),
    ),
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  const columnCount = Math.max(ENTRY_HEADER_FIELDS.length, entryItemFields.length);
  ws["!ref"] = XLSX.utils.encode_range({
    s: { r: 0, c: 0 },
    e: { r: rows.length - 1, c: columnCount - 1 },
  });
  ws["!cols"] = Array.from({ length: columnCount }, (_, index) => ({
    wch: Math.max(
      14,
      (ENTRY_HEADER_FIELDS[index]?.label.length ?? 0) + 2,
      (entryItemFields[index]?.label.length ?? 0) + 2,
    ),
  }));
  return ws;
};

// ---------- export: the entry currently on screen ----------
export const exportPurchaseToExcel = (
  values: PurchaseFormValues,
  fileName = "purchase-entry",
  options: { includeBinLocation?: boolean } = {},
) => {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    wb,
    purchaseEntrySheet(values, options.includeBinLocation ?? false),
    "Purchase Entry",
  );
  download(wb, fileName);
};

// ---------- export: everything in Manage Purchase ----------
export const exportPurchaseListToExcel = (entries: PurchaseEntry[], fileName = "purchase-entries") => {
  const headerRows: FormRecord[] = [];
  const itemRows: FormRecord[] = [];

  entries.forEach((e) => {
    const h: FormRecord = { __ref: e.id };
    HEADER_FIELDS.forEach((f) => {
      const v = (e as Record<string, unknown>)[f.key];
      h[f.key] = v === null || v === undefined ? "" : f.type === "date" ? String(v).slice(0, 10) : String(v);
    });
    headerRows.push(h);

    (e.items ?? []).forEach((it) => {
      const r: FormRecord = { __ref: e.invoiceNumber ? String(e.invoiceNumber) : e.id };
      ITEM_FIELDS.forEach((f) => {
        const v = (it as Record<string, unknown>)[f.key];
        r[f.key] =
          v === null || v === undefined
            ? ""
            : f.key === "serialNo"
              ? getSerialNumbers(v).join(", ")
              : f.type === "date"
                ? String(v).slice(0, 10)
                : String(v);
      });
      itemRows.push(r);
    });
  });

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, sheetFromRows(HEADER_FIELDS, headerRows, ["Entry ID"]), "Entries");
  XLSX.utils.book_append_sheet(wb, sheetFromRows(ITEM_FIELDS, itemRows, ["Invoice / Entry"]), "All Items");
  download(wb, fileName);
};

// ---------- import ----------
const cellToString = (value: unknown, type: FieldDef["type"]): string => {
  if (value === null || value === undefined) return "";

  if (value instanceof Date) {
    // +12h absorbs the small timezone offsets SheetJS adds to date cells
    const d = new Date(value.getTime() + 12 * 3600 * 1000);
    const pad = (x: number) => String(x).padStart(2, "0");
    return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  }

  const s = String(value).trim();
  if (type === "date" && s) {
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    const dmy = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/); // dd/mm/yyyy
    if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
    const parsed = new Date(s);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10);
  }
  return s;
};

const readSheet = (
  ws: XLSX.WorkSheet,
  fields: readonly FieldDef[],
  sheetName: string,
): FormRecord[] => {
  const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, {
    header: 1,
    defval: "",
    raw: true,
  });
  const byLabel = new Map(fields.map((f) => [norm(f.label), f]));
  const byKey = new Map(fields.map((f) => [norm(f.key), f]));
  const fieldForColumn = (value: unknown) => {
    if (typeof value !== "string") return undefined;
    const column = norm(value);
    return byLabel.get(column) ?? byKey.get(column);
  };

  let headerIndex = -1;
  let columns: (FieldDef | undefined)[] = [];
  let bestMatchCount = 0;

  rows.forEach((row, index) => {
    const matchedColumns = row.map(fieldForColumn);
    const matchCount = matchedColumns.filter(Boolean).length;
    if (matchCount > bestMatchCount) {
      headerIndex = index;
      columns = matchedColumns;
      bestMatchCount = matchCount;
    }
  });

  if (headerIndex === -1) {
    throw new Error(
      `Could not find recognized column headers on the "${sheetName}" sheet. Use the exported template's column names.`,
    );
  }

  return rows.slice(headerIndex + 1).map((row) => {
    const out: FormRecord = {};
    columns.forEach((field, index) => {
      if (field) out[field.key] = cellToString(row[index], field.type);
    });
    return out;
  });
};

export interface ExcelImportResult {
  values: PurchaseFormValues;
  itemCount: number;
}

export const importPurchaseFromExcel = async (
  file: File,
  options: { includeBinLocation?: boolean } = {},
): Promise<ExcelImportResult> => {
  if (!/\.(xlsx|xls)$/i.test(file.name)) throw new Error("Choose an .xlsx or .xls file.");

  const wb = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true });

  const findSheet = (name: string) =>
    wb.Sheets[wb.SheetNames.find((s) => norm(s) === norm(name)) ?? ""];
  const combinedSheet = findSheet("Purchase Entry");
  const headerSheet = findSheet(HEADER_SHEET) ?? combinedSheet ?? wb.Sheets[wb.SheetNames[0]];
  const itemsSheet =
    findSheet(ITEMS_SHEET) ??
    combinedSheet ??
    wb.Sheets[wb.SheetNames[1]];
  if (!headerSheet || !itemsSheet) {
    throw new Error(
      `The file needs a "Purchase Entry" sheet, or the older "${HEADER_SHEET}" and "${ITEMS_SHEET}" sheets. Export a file first to get the layout.`,
    );
  }

  const headerRow = readSheet(headerSheet, ENTRY_HEADER_FIELDS, HEADER_SHEET)[0] ?? {};
  const header: FormRecord = { ...emptyHeader(), ...headerRow };

  const items: ItemFormRow[] = readSheet(
    itemsSheet,
    getEntryItemFields(options.includeBinLocation ?? false),
    ITEMS_SHEET,
  )
    .map((r) => {
      const serialNumbers = r.serialNo
        .split(/[\n,;]/)
        .map((serial) => serial.trim())
        .filter(Boolean);
      return {
        ...emptyItem(),
        ...r,
        serialNo: serialNumbers.length ? serializeSerialNumbers(serialNumbers) : "",
        serialTracking: serialNumbers.length ? "yes" : "no",
      } as ItemFormRow;
    })
    .filter((r) => !isBlankItem(r));

  if (items.length === 0) {
    throw new Error(
      `No item details found. Enter at least one item on the "${ITEMS_SHEET}" tab, one item per row, then import the workbook again.`,
    );
  }

  return { values: withComputed({ header, items }), itemCount: items.length };
};
