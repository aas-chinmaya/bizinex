import type { ItemKey } from "../types/purchase.types";

/** Every purchase item is shown as 3 rows. */
export const ITEM_ROWS: { title: string; keys: ItemKey[] }[] = [
  {
    title: "Product",
    keys: [
      "productId", "category", "subcategory", "brand", "sku", "variantId", "unitId",
    ],
  },
  {
    title: "Quantity and batch",
    keys: [
      "variantType", "variantValue", "purchaseOrderItemId", "orderedQuantity",
      "receivedQuantity", "acceptedQuantity", "rejectedQuantity", "freeQty",
      "serialNo", "batchNo", "mfgDate", "expiryDate",
    ],
  },
  {
    title: "Price and tax",
    keys: [
      "purchaseRate", "sellingPrice", "discountPercentage", "discountAmount", "cgst",
      "sgst", "igst", "cess", "taxAmount", "lineTotal",
    ],
  },
];

/** Required to identify the product in a purchase entry. */
export const SKU_REQUIRED: readonly string[] = [
  "productId",
];
