import {
  HEADER_FIELDS,
  ITEM_FIELDS,
  type FieldDef,
  type FormRecord,
  type ItemFormRow,
  type PurchaseEntry,
  type PurchaseFormValues,
  type PurchasePayload,
  type PurchaseVariantPayload,
} from "../types/purchase.types";

// ---------- helpers ----------
let seq = 0;
const uid = () => `row-${Date.now()}-${seq++}`;
const has = (v: string | undefined) => v !== undefined && v !== "";
const n = (v: string | undefined) => {
  const x = parseFloat(v ?? "");
  return Number.isFinite(x) ? x : 0;
};
const hasQuantityAndRate = (row: ItemFormRow) =>
  n(has(row.acceptedQuantity) ? row.acceptedQuantity : row.receivedQuantity) > 0 &&
  n(row.purchaseRate) > 0;
const r2 = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100;
const str = (x: number) => String(r2(x));
const REQUIRED_ITEM_FIELDS = [
  ["productId", "Product ID"],
  ["category", "Category"],
  ["subcategory", "Subcategory"],
  ["brand", "Brand"],
] as const;

const toStr = (v: unknown, type: FieldDef["type"]): string => {
  if (v === null || v === undefined) return "";
  if (type === "date") return String(v).slice(0, 10);
  return String(v);
};

export const getSerialNumbers = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value
      .filter((serial): serial is string => typeof serial === "string")
      .map((serial) => serial.trim())
      .filter(Boolean);
  }
  if (typeof value !== "string" || !value.trim()) return [];

  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) return getSerialNumbers(parsed);
  } catch {
    // Values that are not JSON are legacy single serial numbers.
  }
  return [value.trim()];
};

export const serializeSerialNumbers = (serialNumbers: string[]) =>
  JSON.stringify(serialNumbers);

// ---------- empty state ----------
export const emptyItem = (): ItemFormRow => {
  const row: ItemFormRow = { _key: uid() };
  ITEM_FIELDS.forEach((f) => (row[f.key] = ""));
  row.serialTracking = "no";
  return row;
};

export const emptyHeader = (): FormRecord => {
  const h: FormRecord = {};
  HEADER_FIELDS.forEach((f) => (h[f.key] = ""));
  h.entryDate = new Date().toISOString().slice(0, 10);
  return h;
};

export const emptyForm = (): PurchaseFormValues => ({
  header: emptyHeader(),
  items: [emptyItem()],
});

/** A row the user never touched */
export const isBlankItem = (row: ItemFormRow) =>
  ITEM_FIELDS.every((f) => f.computed || f.generated || !has(row[f.key]));

// ---------- API entry -> form ----------
export const entryToForm = (entry: PurchaseEntry): PurchaseFormValues => {
  const header: FormRecord = {};
  HEADER_FIELDS.forEach((f) => {
    header[f.key] = toStr((entry as Record<string, unknown>)[f.key], f.type);
  });

  const items = (entry.items ?? []).flatMap((item, itemIndex) => {
    const variants = item.variants?.length
      ? item.variants.map((variant) => ({
          item: { ...item, ...variant, productId: item.productId },
          variantGroupId: `entry-item-${item.id ?? itemIndex}`,
        }))
      : [{ item, variantGroupId: undefined }];

    return variants.map(({ item: sourceItem, variantGroupId }) => {
      const row: ItemFormRow = { _key: uid() };
      if (sourceItem.id) row.id = sourceItem.id;
      const product = "product" in sourceItem ? sourceItem.product : undefined;
      ITEM_FIELDS.forEach((f) => {
        if (f.key === "serialNo") {
          const serialNumbers = getSerialNumbers(
            sourceItem.serialNo ?? sourceItem.serialNumbers,
          );
          row.serialNo = serialNumbers.length
            ? serializeSerialNumbers(serialNumbers)
            : "";
        } else {
          const value =
            (sourceItem as Record<string, unknown>)[f.key] ??
            (f.key === "category"
              ? product?.categoryId
              : f.key === "subcategory"
                ? product?.subCategoryId
                : f.key === "brand"
                  ? product?.brandId
                  : undefined);
          row[f.key] = toStr(value, f.type);
        }
      });
      if ("barcode" in sourceItem && sourceItem.barcode !== null) {
        row.barcode = String(sourceItem.barcode ?? "");
      }
      if ("variant" in sourceItem && sourceItem.variant?.attributes?.length) {
        row.variantAttributes = JSON.stringify(sourceItem.variant.attributes);
      }
      if (variantGroupId) {
        row.variantGroupId = variantGroupId;
        row.variantLoadStatus = "loaded";
      }
      const serialNumbers = getSerialNumbers(
        sourceItem.serialNo ?? sourceItem.serialNumbers,
      );
      row.serialTracking = serialNumbers.length ? "yes" : "no";
      return row;
    });
  });

  return { header, items: items.length ? items : [emptyItem()] };
};

// ---------- calculations ----------
export const calcItem = (row: ItemFormRow) => {
  const qty = n(
    has(row.acceptedQuantity) ? row.acceptedQuantity : row.receivedQuantity,
  );
  const base = qty * n(row.purchaseRate);
  const pct = n(row.discountPercentage);
  const discount = pct > 0 ? (base * pct) / 100 : n(row.discountAmount);
  const taxable = base - discount;
  const tax = hasQuantityAndRate(row)
    ? n(row.cgst) + n(row.sgst) + n(row.igst) + n(row.cess)
    : 0;
  return {
    base: r2(base),
    discount: r2(discount),
    taxable: r2(taxable),
    tax: r2(tax),
    lineTotal: r2(taxable + tax),
  };
};

/** Returns a copy of the form with every calculated field filled in. */
export const withComputed = (
  values: PurchaseFormValues,
): PurchaseFormValues => {
  let subtotal = 0,
    discount = 0,
    cgst = 0,
    sgst = 0,
    igst = 0,
    cess = 0;

  const items = values.items.map((row) => {
    const c = calcItem(row);
    subtotal += c.base;
    discount += c.discount;
    if (hasQuantityAndRate(row)) {
      cgst += n(row.cgst);
      sgst += n(row.sgst);
      igst += n(row.igst);
      cess += n(row.cess);
    }
    const hasData = !isBlankItem(row);
    return {
    ...row,
    discountAmount:
      n(row.discountPercentage) > 0 ? str(c.discount) : row.discountAmount,
    taxAmount: hasData && hasQuantityAndRate(row) ? str(c.tax) : "",
    lineTotal: hasData ? str(c.lineTotal) : "",
    } as ItemFormRow;
  });

  const taxable = subtotal - discount;
  const grand = taxable + cgst + sgst + igst + cess + n(values.header.roundOff);
  const hasItems = items.some((r) => !isBlankItem(r));

  const header: FormRecord = {
    ...values.header,
    subtotal: hasItems ? str(subtotal) : "",
    discount: hasItems ? str(discount) : "",
    taxableAmount: hasItems ? str(taxable) : "",
    cgst: hasItems ? str(cgst) : "",
    sgst: hasItems ? str(sgst) : "",
    igst: hasItems ? str(igst) : "",
    cess: hasItems ? str(cess) : "",
    grandTotal: hasItems ? str(grand) : "",
    balanceAmount: hasItems ? str(grand - n(values.header.paidAmount)) : "",
  };

  return { header, items };
};

// ---------- validation ----------
export const validateForm = (values: PurchaseFormValues): string[] => {
  const errors: string[] = [];
  const rows = values.items.filter((r) => !isBlankItem(r));

  if (rows.length === 0) errors.push("Add at least one item with details.");

  const serials = new Map<string, number>();
  rows.forEach((row, i) => {
    const label = `Item ${i + 1}`;
    REQUIRED_ITEM_FIELDS.forEach(([key, name]) => {
      if (!has(row[key]) || !row[key].trim()) {
        errors.push(`${label}: ${name} is required.`);
      }
    });
    if (row.variantGroupId && !row.variantId?.trim()) {
      errors.push(
        `${label}: The selected product's variant data is missing its ID. Reload the product variants and try again.`,
      );
    }
    ITEM_FIELDS.forEach((f) => {
      if (
        f.type === "number" &&
        has(row[f.key]) &&
        Number.isNaN(Number(row[f.key]))
      ) {
        errors.push(`${label}: ${f.label} must be a number.`);
      }
    });
    if (
      has(row.mfgDate) &&
      has(row.expiryDate) &&
      row.expiryDate < row.mfgDate
    ) {
      errors.push(`${label}: Expiry date is before the manufacturing date.`);
    }
    if (row.serialTracking === "yes") {
      const receivedQuantity = Number(row.receivedQuantity);
      if (!Number.isInteger(receivedQuantity) || receivedQuantity < 1) {
        errors.push(`${label}: Received Qty must be a whole number greater than zero when serial numbers are required.`);
      } else {
        const serialNumbers = getSerialNumbers(row.serialNo).slice(0, receivedQuantity);
        if (serialNumbers.length !== receivedQuantity || serialNumbers.some((serial) => !serial)) {
          errors.push(`${label}: Enter one serial number for each received unit.`);
        }
        serialNumbers.forEach((serial) => {
          if (!serial) return;
          if (serials.has(serial)) {
            errors.push(`${label}: Serial No "${serial}" is repeated in this entry.`);
          }
          serials.set(serial, i);
        });
      }
    }
  });

  HEADER_FIELDS.forEach((f) => {
    if (
      !f.computed &&
      f.type === "number" &&
      has(values.header[f.key]) &&
      Number.isNaN(Number(values.header[f.key]))
    ) {
      errors.push(`${f.label} must be a number.`);
    }
  });

  return errors;
};

// ---------- form -> API payload ----------
const convert = (f: FieldDef, v: string): string | number =>
  f.type === "number"
    ? Number(v)
    : f.type === "date"
      ? v.slice(0, 10)
      : v.trim();

export const formToPayload = (values: PurchaseFormValues): PurchasePayload => {
  const c = withComputed(values);
  const payload: PurchasePayload = { items: [] };

  HEADER_FIELDS.forEach((f) => {
    if (f.backendManaged) return;
    const v = c.header[f.key];
    // Omit empty fields so Prisma can apply nullable fields and database defaults.
    if (has(v)) (payload as Record<string, unknown>)[f.key] = convert(f, v);
  });

  const groupedItems = new Map<string, PurchasePayload["items"][number]>();
  c.items.filter((row) => !isBlankItem(row)).forEach((row) => {
    const variantId = row.variantId?.trim();
    if (row.variantGroupId && !variantId) {
      throw new Error(
        `Cannot save ${row.sku || "product variant"} because its product variant ID is missing.`,
      );
    }
    const groupKey = row.variantGroupId || `row-${row._key}`;
    let item = groupedItems.get(groupKey);
    if (!item) {
      item = {
        productId: row.productId.trim(),
        category: row.category.trim(),
        subcategory: row.subcategory.trim(),
        brand: row.brand.trim(),
        variants: [],
      };
      groupedItems.set(groupKey, item);
      payload.items.push(item);
    }

    const numericValue = (key: string) => (has(row[key]) ? Number(row[key]) : 0);
    const taxValue = (key: string) =>
      hasQuantityAndRate(row) ? numericValue(key) : 0;
    const dateValue = (key: "mfgDate" | "expiryDate") =>
      has(row[key]) ? row[key].slice(0, 10) : null;
    const quantity = Number(row.receivedQuantity);
    const variant: PurchaseVariantPayload = {
      variantId: variantId ?? "",
      orderedQuantity: numericValue("orderedQuantity"),
      receivedQuantity: numericValue("receivedQuantity"),
      acceptedQuantity: numericValue("acceptedQuantity"),
      rejectedQuantity: numericValue("rejectedQuantity"),
      freeQty: numericValue("freeQty"),
      purchaseRate: numericValue("purchaseRate"),
      sellingPrice: numericValue("sellingPrice"),
      discountAmount: numericValue("discountAmount"),
      discountPercentage: numericValue("discountPercentage"),
      taxAmount: taxValue("taxAmount"),
      cgst: taxValue("cgst"),
      sgst: taxValue("sgst"),
      igst: taxValue("igst"),
      cess: taxValue("cess"),
      batchNo: row.batchNo?.trim() ?? "",
      mfgDate: dateValue("mfgDate"),
      expiryDate: dateValue("expiryDate"),
      binLocationId: row.binLocationId?.trim() || null,
      serialNumbers:
        row.serialTracking === "yes"
          ? getSerialNumbers(row.serialNo).slice(0, quantity)
          : [],
    };
    item.variants.push(variant);
  });

  return payload;
};
