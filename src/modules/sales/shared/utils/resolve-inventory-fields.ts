/**
 * Resolves the optional inventory fields (variantId, batchId, batchNumber,
 * freeQuantity) from a raw products-and-services-with-inventory row.
 * Shared so the mapper can keep them on SelectedItem.
 */
/** Keep false: purchase-side free qty is not a sale-side free qty. */
const INCLUDE_PURCHASE_FREE_QTY = false;

export interface InventoryFields {
  variantId: string | null;
  batchNumber: string | null;
  batchId: string | null;
  freeQuantity: number | null;
}

/**
 * Resolve the 4 optional inventory fields from a catalog product
 * (products-and-services-with-inventory response).
 *  - Services never have them -> all null.
 *  - batchId / batchNumber come from the FIFO batch (fifoBatches[]), the batch
 *    that will actually be sold; the first purchase entry is NOT used because it
 *    is usually a different, batch-less entry.
 *  - freeQuantity comes from the same batch's purchase entry (or top-level).
 *  - Anything missing stays null so it is omitted from the payload.
 */
export function resolveInventoryFields(src: unknown): InventoryFields {
  const empty: InventoryFields = {
    variantId: null,
    batchNumber: null,
    batchId: null,
    freeQuantity: null,
  };
  if (!src || typeof src !== "object") return empty;
  const root = src as Record<string, unknown>;
  // The selected item may be the raw API product or a mapped object that keeps
  // the raw product under some key (raw / original / data / apiItem ...).
  // Pull in any first-level object that carries the inventory arrays.
  const INV_KEYS = ["fifoBatches", "inventory", "purchaseEntryItems"];
  const holders = Object.values(root).filter(
    (v): v is Record<string, unknown> =>
      !!v &&
      typeof v === "object" &&
      !Array.isArray(v) &&
      INV_KEYS.some((k) => Array.isArray((v as Record<string, unknown>)[k])),
  );
  const a: Record<string, unknown> = Object.assign({}, ...holders, root);

  const kind = String(a.classification ?? a.type ?? a.itemType ?? "").toUpperCase();
  const isService =
    kind.includes("SERVICE") ||
    (("serviceName" in a || "serviceCode" in a || "sacCode" in a) &&
      !("inventory" in a) &&
      !("fifoBatches" in a));
  if (isService) return empty;

  const arr = (v: unknown): Record<string, unknown>[] =>
    Array.isArray(v) ? (v.filter((x) => x && typeof x === "object") as Record<string, unknown>[]) : [];
  const str = (v: unknown) => {
    const s = v == null ? "" : String(v).trim();
    return s || null;
  };

  const fifo = arr(a.fifoBatches);
  const batch =
    fifo.find((b) => str(b.batchNo) && Number(b.availableQuantity) > 0) ||
    fifo.find((b) => str(b.batchNo)) ||
    null;
  const batchPe = (batch?.purchaseEntryItem ?? null) as Record<string, unknown> | null;
  const inv0 = arr(a.inventory)[0] || null;
  const pe = arr(a.purchaseEntryItems);
  const peWithBatch = pe.find((p) => str(p.batchNo)) || null;

  const variantId = str(
    a.variantId ?? batchPe?.variantId ?? inv0?.variantId ?? peWithBatch?.variantId ?? pe[0]?.variantId,
  );
  const batchId = str(batch?.id ?? a.batchId);
  const batchNumber = str(batch?.batchNo ?? a.batchNumber ?? a.batchNo ?? peWithBatch?.batchNo);

  // Backend deducts stock = quantity + freeQuantity on every sale, so the
  // purchase entry's free qty (what the supplier gave US) must NOT be copied
  // onto a sale line. Only an explicit sale-side freeQuantity is used.
  const freeRaw =
    (INCLUDE_PURCHASE_FREE_QTY
      ? batchPe?.freeQty ?? peWithBatch?.freeQty
      : undefined) ??
    a.freeQuantity ??
    a.freeQty;
  const free = freeRaw != null && freeRaw !== "" ? Number(freeRaw) : NaN;

  return {
    variantId,
    batchNumber,
    batchId,
    freeQuantity: Number.isFinite(free) && free > 0 ? free : null,
  };
}
