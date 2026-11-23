import type { ItemFormRow } from "../../types/purchase.types";
import { ITEM_FIELDS } from "../../types/purchase.types";
import { formatMoney } from "../../utils/format";

interface VariantAttribute {
  name: string;
  value: string;
}

export interface ProductVariantPurchaseRow {
  index: number;
  item: ItemFormRow;
  amount: unknown;
}

interface Props {
  rows: ProductVariantPurchaseRow[];
  onChange: (index: number, key: string, value: string) => void;
}

const FIELD_KEYS = [
  "purchaseOrderItemId",
  "orderedQuantity",
  "receivedQuantity",
  "acceptedQuantity",
  "rejectedQuantity",
  "freeQty",
  "serialNo",
  "batchNo",
  "mfgDate",
  "expiryDate",
  "purchaseRate",
] as const;

const getAttributes = (item: ItemFormRow): VariantAttribute[] => {
  if (!item.variantAttributes) return [];
  try {
    const parsed: unknown = JSON.parse(item.variantAttributes);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (attribute): attribute is VariantAttribute =>
        Boolean(attribute) &&
        typeof attribute === "object" &&
        typeof attribute.name === "string" &&
        typeof attribute.value === "string",
    );
  } catch {
    return [];
  }
};

const getSerialSlots = (value: string | undefined): string[] => {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.map((serial) => (typeof serial === "string" ? serial : ""));
    }
  } catch {
    return [value];
  }
  return [];
};

const fieldByKey = new Map(ITEM_FIELDS.map((field) => [field.key, field]));

export default function ProductVariantPurchaseTable({ rows, onChange }: Props) {
  const attributeNames = Array.from(
    new Set(rows.flatMap(({ item }) => getAttributes(item).map(({ name }) => name))),
  );
  const columns = [
    ...attributeNames,
    "SKU",
    "Barcode",
    ...FIELD_KEYS.map((key) => fieldByKey.get(key)?.label ?? key),
    "Amount",
  ];

  const handleChange = (
    index: number,
    item: ItemFormRow,
    key: string,
    value: string,
  ) => {
    if (key === "receivedQuantity" && item.serialTracking === "yes") {
      const quantity = Number(value);
      const count = Number.isInteger(quantity) && quantity > 0 ? quantity : 0;
      const serials = getSerialSlots(item.serialNo);
      onChange(
        index,
        "serialNo",
        JSON.stringify(
          Array.from({ length: count }, (_, serialIndex) => serials[serialIndex] ?? ""),
        ),
      );
    }
    onChange(index, key, value);
  };

  return (
    <div className="space-y-2">
      <h5 className="text-sm font-semibold text-slate-700">
        Variant Details{attributeNames.length ? ` (${attributeNames.join(" & ")})` : ""}
      </h5>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full min-w-max border-collapse text-left text-xs">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              {columns.map((column) => (
                <th
                  key={column}
                  className="whitespace-nowrap border-b border-slate-200 px-3 py-2 font-semibold"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ index, item, amount }) => {
              const attributes = getAttributes(item);
              const receivedQuantity = Number(item.receivedQuantity);
              const serialCount =
                Number.isInteger(receivedQuantity) && receivedQuantity > 0
                  ? receivedQuantity
                  : 0;
              const serialSlots = getSerialSlots(item.serialNo);

              return (
                <tr key={item._key} className="border-b border-slate-100 last:border-0">
                  {attributeNames.map((name) => (
                    <td key={name} className="whitespace-nowrap px-3 py-2 text-slate-700">
                      {attributes.find((attribute) => attribute.name === name)?.value || "—"}
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-3 py-2 font-medium text-slate-700">
                    {item.sku || "—"}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                    {item.barcode || "—"}
                  </td>
                  {FIELD_KEYS.map((key) => {
                    if (key === "serialNo") {
                      return (
                        <td key={key} className="min-w-52 px-2 py-1.5">
                          <label className="mb-1 flex items-center gap-2 whitespace-nowrap text-slate-600">
                            <input
                              type="checkbox"
                              checked={item.serialTracking === "yes"}
                              onChange={(event) => {
                                const required = event.target.checked;
                                onChange(index, "serialTracking", required ? "yes" : "no");
                                onChange(
                                  index,
                                  "serialNo",
                                  required
                                    ? JSON.stringify(
                                        Array.from({ length: serialCount }, (_, serialIndex) =>
                                          serialSlots[serialIndex] ?? "",
                                        ),
                                      )
                                    : "",
                                );
                              }}
                            />
                            Serial numbers required
                          </label>
                          {item.serialTracking === "yes" &&
                            (serialCount > 0 ? (
                              <div className="flex flex-col gap-1">
                                {Array.from({ length: serialCount }, (_, serialIndex) => (
                                  <input
                                    key={serialIndex}
                                    className="h-7 w-48 rounded-md border border-slate-200 bg-white px-2 text-xs outline-none focus:border-primary"
                                    type="text"
                                    aria-label={`Serial number ${serialIndex + 1}, ${item.sku || `variant ${index + 1}`}`}
                                    value={serialSlots[serialIndex] ?? ""}
                                    onChange={(event) => {
                                      const serials = Array.from(
                                        { length: serialCount },
                                        (_, currentIndex) =>
                                          currentIndex === serialIndex
                                            ? event.target.value
                                            : serialSlots[currentIndex] ?? "",
                                      );
                                      onChange(index, "serialNo", JSON.stringify(serials));
                                    }}
                                  />
                                ))}
                              </div>
                            ) : (
                              <span className="text-slate-400">Enter received qty first</span>
                            ))}
                        </td>
                      );
                    }

                    const field = fieldByKey.get(key);
                    return (
                      <td key={key} className="min-w-32 px-2 py-1.5">
                        <input
                          className="h-8 w-32 rounded-md border border-slate-200 bg-white px-2 text-right text-xs outline-none focus:border-primary"
                          type={field?.type ?? "text"}
                          min={field?.type === "number" ? 0 : undefined}
                          step={field?.type === "number" ? "any" : undefined}
                          aria-label={`${field?.label ?? key}, ${item.sku || `variant ${index + 1}`}`}
                          value={item[key] ?? ""}
                          onChange={(event) =>
                            handleChange(index, item, key, event.target.value)
                          }
                        />
                      </td>
                    );
                  })}
                  <td className="whitespace-nowrap px-3 py-2 text-right font-medium tabular-nums text-slate-700">
                    {formatMoney(typeof amount === "number" ? amount : Number(amount) || null)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
