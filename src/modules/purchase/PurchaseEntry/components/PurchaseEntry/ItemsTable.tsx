
import { useMemo, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import BrandForm from "@/modules/items/components/masters/brand/BrandForm";
import CategoryForm from "@/modules/items/components/masters/category/CategoryForm";
import SubCategoryForm from "@/modules/items/components/masters/sub-category/SubCategoryForm";
import UnitForm from "@/modules/items/components/masters/unit/UnitForm";
import VariantTypeForm from "@/modules/items/components/masters/variant-type/VariantTypeForm";
import VariantValueForm from "@/modules/items/components/masters/variant-value/VariantValueForm";
import ItemForm from "@/modules/items/components/products/ItemForm";
import { productVariantService } from "@/modules/items/services/product-variant.service";
import type { CreatedLookupOption } from "@/modules/items/utils/created-lookup-option";
import type { ItemFormRow } from "../../types/purchase.types";
import { ITEM_FIELDS } from "../../types/purchase.types";
import type { PurchaseFormApi } from "../../hooks/usePurchaseForm";
import type { LookupOption, PurchaseLookups } from "../../hooks/usePurchaseLookups";
import { emptyItem, getSerialNumbers, serializeSerialNumbers } from "../../services/purchaseForm.service";
import { formatMoney } from "../../utils/format";
import { ITEM_ROWS, SKU_REQUIRED } from "../../utils/itemLayout";
import { ui } from "../../utils/ui";
import EditableLookupField from "./EditableLookupField";
import ProductVariantPurchaseTable, {
  type ProductVariantPurchaseRow,
} from "./ProductVariantPurchaseTable";

interface Props {
  form: PurchaseFormApi;
  lookups: PurchaseLookups;
  showBinLocation?: boolean;
}

const CREATE_FIELDS = {
  product: { field: "productId", lookup: "products", label: "product" },
  category: { field: "category", lookup: "categories", label: "category" },
  subcategory: { field: "subcategory", lookup: "subcategories", label: "subcategory" },
  brand: { field: "brand", lookup: "brands", label: "brand" },
  variantType: { field: "variantType", lookup: "variantTypes", label: "variant type" },
  variantValue: { field: "variantValue", lookup: "variantValues", label: "variant value" },
  unit: { field: "unitId", lookup: "units", label: "unit" },
} as const;

type CreateField = keyof typeof CREATE_FIELDS;
type LookupListKey = (typeof CREATE_FIELDS)[CreateField]["lookup"];
type CreatedLookupOptions = Partial<Record<LookupListKey, LookupOption[]>>;

const CREATE_KIND_BY_FIELD: Partial<Record<string, CreateField>> = {
  productId: "product",
  category: "category",
  subcategory: "subcategory",
  brand: "brand",
  variantType: "variantType",
  variantValue: "variantValue",
  unitId: "unit",
};

const mergeLookupOptions = (
  options: LookupOption[],
  createdOptions: LookupOption[] = [],
) => {
  const merged = new Map(options.map((option) => [option.value, option]));
  createdOptions.forEach((option) => merged.set(option.value, option));
  return [...merged.values()];
};

interface ItemGroup {
  id: string;
  indices: number[];
  hasVariants: boolean;
}

const belongsToGroup = (item: ItemFormRow, groupId: string) =>
  item.variantGroupId ? item.variantGroupId === groupId : item._key === groupId;

const getItemGroups = (items: ItemFormRow[]): ItemGroup[] => {
  const groups: ItemGroup[] = [];
  items.forEach((item, index) => {
    const id = item.variantGroupId || item._key;
    const lastGroup = groups[groups.length - 1];
    if (item.variantGroupId && lastGroup?.id === id) {
      lastGroup.indices.push(index);
    } else {
      groups.push({
        id,
        indices: [index],
        hasVariants: Boolean(item.variantGroupId),
      });
    }
  });
  return groups;
};

const replaceGroup = (
  items: ItemFormRow[],
  groupId: string,
  replacement: ItemFormRow[],
) => {
  const firstIndex = items.findIndex((item) => belongsToGroup(item, groupId));
  if (firstIndex < 0) return items;
  const nextItems = items.filter((item) => !belongsToGroup(item, groupId));
  nextItems.splice(firstIndex, 0, ...replacement);
  return nextItems;
};

/** Each purchase item is a block of 3 rows: Product, Quantity and batch, Price and tax. */
export default function ItemsTable({ form, lookups, showBinLocation = false }: Props) {
  const { values, computed, setItem, addItem, duplicateItem } = form;
  const [createdOptions, setCreatedOptions] = useState<CreatedLookupOptions>({});
  const [createTarget, setCreateTarget] = useState<{ kind: CreateField; itemIndex: number } | null>(null);
  const fields = useMemo(() => new Map(ITEM_FIELDS.map((f) => [f.key, f])), []);
  const valuesRef = useRef(values);
  valuesRef.current = values;
  const requestId = useRef(0);
  const activeRequests = useRef(new Map<string, number>());
  const groups = useMemo(() => getItemGroups(values.items), [values.items]);
  const itemRows = useMemo(
    () => ITEM_ROWS.map((itemRow) => ({
      ...itemRow,
      keys: [
        ...itemRow.keys.filter((key) => key !== "sku" && key !== "variantId"),
        ...(showBinLocation && itemRow.title === "Product" ? ["binLocationId" as const] : []),
      ],
    })),
    [showBinLocation],
  );
  const count = groups.length;
  const availableLookups = useMemo<PurchaseLookups>(
    () => ({
      ...lookups,
      products: mergeLookupOptions(lookups.products, createdOptions.products),
      units: mergeLookupOptions(lookups.units, createdOptions.units),
      categories: mergeLookupOptions(lookups.categories, createdOptions.categories),
      subcategories: mergeLookupOptions(lookups.subcategories, createdOptions.subcategories),
      brands: mergeLookupOptions(lookups.brands, createdOptions.brands),
      variantTypes: mergeLookupOptions(lookups.variantTypes, createdOptions.variantTypes),
      variantValues: mergeLookupOptions(lookups.variantValues, createdOptions.variantValues),
    }),
    [createdOptions, lookups],
  );
  const replaceCurrentGroup = (groupId: string, replacement: ItemFormRow[]) => {
    const current = valuesRef.current;
    const next = {
      ...current,
      items: replaceGroup(current.items, groupId, replacement),
    };
    valuesRef.current = next;
    form.replace(next);
  };
  const loadProductVariants = async (productId: string, groupId: string) => {
    const source = valuesRef.current.items.find((item) => belongsToGroup(item, groupId));
    if (!source) return;

    activeRequests.current.delete(groupId);
    const baseRow: ItemFormRow = { ...source, productId };
    delete baseRow.id;
    [
      "variantType",
      "variantValue",
      "variantId",
      "sku",
      "barcode",
      "variantAttributes",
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
      "sellingPrice",
      "discountAmount",
      "discountPercentage",
      "cgst",
      "sgst",
      "igst",
      "cess",
      "taxAmount",
      "lineTotal",
    ].forEach((key) => {
      baseRow[key] = "";
    });
    baseRow.serialTracking = "no";

    if (!productId) {
      delete baseRow.variantGroupId;
      delete baseRow.variantLoadStatus;
      delete baseRow.variantLoadError;
      replaceCurrentGroup(groupId, [baseRow]);
      return;
    }

    const currentRequestId = ++requestId.current;
    activeRequests.current.set(groupId, currentRequestId);
    baseRow.variantGroupId = groupId;
    baseRow.variantLoadStatus = "loading";
    delete baseRow.variantLoadError;
    replaceCurrentGroup(groupId, [baseRow]);

    try {
      const variants = await productVariantService.getByProduct(productId);
      if (activeRequests.current.get(groupId) !== currentRequestId) return;
      const current = valuesRef.current.items.find((item) => belongsToGroup(item, groupId));
      if (!current || current.productId !== productId) return;

      if (variants.length === 0) {
        const unvariantedRow = { ...current };
        delete unvariantedRow.variantGroupId;
        delete unvariantedRow.variantAttributes;
        delete unvariantedRow.variantLoadStatus;
        delete unvariantedRow.variantLoadError;
        delete unvariantedRow.barcode;
        replaceCurrentGroup(groupId, [unvariantedRow]);
        return;
      }

      const variantRows: ItemFormRow[] = variants.map((variant, index) => {
        const attribute = variant.attributes[0];
        const variantTypeOptions = availableLookups.variantTypes.filter(
          (option) =>
            !option.parentId ||
            !current.subcategory ||
            option.parentId === current.subcategory,
        );
        const variantTypeOption =
          variantTypeOptions.find(
            (option) => option.value === attribute?.attributeId,
          ) ??
          variantTypeOptions.find(
            (option) => option.label === attribute?.name,
          );
        const variantValueOptions = availableLookups.variantValues.filter(
          (option) =>
            !option.parentId ||
            !variantTypeOption ||
            option.parentId === variantTypeOption.value,
        );
        const variantValueOption =
          availableLookups.variantValues.find(
            (option) => option.value === attribute?.attributeValueId,
          ) ??
          variantValueOptions.find(
            (option) => option.label === attribute?.value,
          );
        const variantType = variantTypeOption?.value ?? attribute?.attributeId ?? "";
        const variantValue =
          variantValueOption?.value ?? attribute?.attributeValueId ?? "";
        const row: ItemFormRow = {
          ...current,
          _key: index === 0 ? current._key : emptyItem()._key,
          variantGroupId: groupId,
          variantId: variant.id,
          variantType,
          variantValue,
          sku: variant.sku,
          barcode: variant.barcode ?? "",
          variantAttributes: JSON.stringify(variant.attributes),
          variantLoadStatus: "loaded",
        };
        delete row.variantLoadError;
        return row;
      });
      replaceCurrentGroup(groupId, variantRows);
    } catch (error) {
      if (activeRequests.current.get(groupId) !== currentRequestId) return;
      const current = valuesRef.current.items.find((item) => belongsToGroup(item, groupId));
      if (!current || current.productId !== productId) return;
      const failedRow = { ...current };
      failedRow.variantLoadStatus = "error";
      failedRow.variantLoadError =
        error instanceof Error ? error.message : "Product variants could not be loaded.";
      replaceCurrentGroup(groupId, [failedRow]);
    } finally {
      if (activeRequests.current.get(groupId) === currentRequestId) {
        activeRequests.current.delete(groupId);
      }
    }
  };
  const createRow = createTarget ? values.items[createTarget.itemIndex] : undefined;
  const createCategoryId = createRow
    ? availableLookups.categories.find(
        (option) => option.value === createRow.category || option.label === createRow.category,
      )?.value ?? createRow.category
    : "";
  const createSubcategoryId = createRow
    ? availableLookups.subcategories.find(
        (option) => option.value === createRow.subcategory || option.label === createRow.subcategory,
      )?.value ?? createRow.subcategory
    : "";
  const createVariantTypeId = createRow
    ? availableLookups.variantTypes.find(
        (option) => option.value === createRow.variantType || option.label === createRow.variantType,
      )?.value ?? createRow.variantType
    : "";

  const handleCreatedOption = (option: CreatedLookupOption) => {
    if (!createTarget) return;

    const config = CREATE_FIELDS[createTarget.kind];
    const target = values.items[createTarget.itemIndex];
    const targetIndices = target?.variantGroupId
      ? values.items.flatMap((item, index) =>
          item.variantGroupId === target.variantGroupId ? [index] : [],
        )
      : [createTarget.itemIndex];
    setCreatedOptions((current) => ({
      ...current,
      [config.lookup]: mergeLookupOptions(
        current[config.lookup] ?? [],
        [option],
      ),
    }));
    if (config.field === "productId" && target) {
      void loadProductVariants(option.value, target.variantGroupId || target._key);
    } else {
      targetIndices.forEach((index) => setItem(index, config.field, option.value));
    }

    if (config.field === "category") {
      targetIndices.forEach((index) => {
        setItem(index, "subcategory", "");
        if (!target?.variantGroupId) {
          setItem(index, "variantType", "");
          setItem(index, "variantValue", "");
          setItem(index, "variantId", "");
        }
      });
    } else if (config.field === "subcategory") {
      if (option.parentId) {
        targetIndices.forEach((index) => setItem(index, "category", option.parentId!));
      }
      if (!target?.variantGroupId) {
        targetIndices.forEach((index) => {
          setItem(index, "variantType", "");
          setItem(index, "variantValue", "");
          setItem(index, "variantId", "");
        });
      }
    } else if (config.field === "variantType") {
      if (option.parentId) {
        targetIndices.forEach((index) => setItem(index, "subcategory", option.parentId!));
        const subcategory = availableLookups.subcategories.find(
          (item) => item.value === option.parentId,
        );
        if (subcategory?.parentId) {
          targetIndices.forEach((index) => setItem(index, "category", subcategory.parentId!));
        }
      }
      targetIndices.forEach((index) => {
        setItem(index, "variantValue", "");
        setItem(index, "variantId", "");
      });
    } else if (config.field === "variantValue") {
      if (option.parentId) {
        targetIndices.forEach((index) => setItem(index, "variantType", option.parentId!));
        const variantType = availableLookups.variantTypes.find(
          (item) => item.value === option.parentId,
        );
        if (variantType?.parentId) {
          targetIndices.forEach((index) => setItem(index, "subcategory", variantType.parentId!));
          const subcategory = availableLookups.subcategories.find(
            (item) => item.value === variantType.parentId,
          );
          if (subcategory?.parentId) {
            targetIndices.forEach((index) => setItem(index, "category", subcategory.parentId!));
          }
        }
      }
      targetIndices.forEach((index) => setItem(index, "variantId", option.value));
    }

    setCreateTarget(null);
  };

  return (
    <section className={ui.card} aria-labelledby="items-title">
      <div className={`${ui.cardHead} flex flex-wrap items-center justify-between gap-3`}>
        <div>
          <h3 id="items-title" className={ui.cardTitle}>
            Purchase items
          </h3>
          <p className={ui.cardSub}>
            {count} {count === 1 ? "item" : "items"}. Fields marked <span className="text-red-600">*</span> are required.
          </p>
        </div>
        <button type="button" className={ui.btnPrimary} onClick={addItem}>
          + Add item
        </button>
      </div>

      <div className="divide-y divide-slate-200">
        {groups.map((group, groupIndex) => {
          const i = group.indices[0];
          const row = values.items[i];
          if (!row) return null;
          const variantRows: ProductVariantPurchaseRow[] = group.indices.map((index) => ({
            index,
            item: values.items[index],
            amount: computed.items[index]?.lineTotal,
          }));
          const groupTotal = group.indices.reduce(
            (total, index) => total + Number(computed.items[index]?.lineTotal || 0),
            0,
          );
          const setGroupItem = (key: string, value: string) => {
            group.indices.forEach((index) => setItem(index, key, value));
          };
          const removeGroup = () => {
            const current = valuesRef.current;
            const nextItems = current.items.filter(
              (item) => !belongsToGroup(item, group.id),
            );
            const next = {
              ...current,
              items: nextItems.length ? nextItems : [emptyItem()],
            };
            valuesRef.current = next;
            form.replace(next);
          };
          const duplicateGroup = () => {
            if (!group.hasVariants) {
              duplicateItem(i);
              return;
            }
            const current = valuesRef.current;
            const sourceRows = current.items.filter((item) =>
              belongsToGroup(item, group.id),
            );
            const duplicateGroupId = emptyItem()._key;
            const copies = sourceRows.map((item) => {
              const copy = {
                ...item,
                _key: emptyItem()._key,
                serialNo: "",
                serialTracking: "no",
                variantGroupId: duplicateGroupId,
              };
              delete copy.id;
              return copy;
            });
            const groupIndexes = current.items.flatMap((item, index) =>
              belongsToGroup(item, group.id) ? [index] : [],
            );
            const lastIndex = Math.max(...groupIndexes);
            const next = {
              ...current,
              items: [
                ...current.items.slice(0, lastIndex + 1),
                ...copies,
                ...current.items.slice(lastIndex + 1),
              ],
            };
            valuesRef.current = next;
            form.replace(next);
          };
          const product = availableLookups.products.find(
            (option) => option.value === row.productId || option.label === row.productId,
          );
          return (
            <article key={group.id} className="px-5 py-5" aria-label={`Item ${groupIndex + 1}`}>
            <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-sm font-semibold text-primary">
                  {groupIndex + 1}
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Item {groupIndex + 1}</h4>
                  <p className="text-xs text-slate-500">
                    {product?.label || row.productId?.trim() || "Product not entered yet"}
                    {group.hasVariants ? " · Variant product" : row.sku?.trim() ? ` · SKU ${row.sku}` : ""}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="block text-xs text-slate-500">Line total</span>
                  <strong className="text-sm tabular-nums text-slate-900">
                    {formatMoney(group.hasVariants ? groupTotal : computed.items[i]?.lineTotal || null)}
                  </strong>
                </div>
                <button type="button" className={ui.link} onClick={duplicateGroup}>
                  Duplicate
                </button>
                <button type="button" className={ui.linkDanger} onClick={removeGroup}>
                  Remove
                </button>
              </div>
            </header>

            <div className="space-y-4">
              {itemRows.map((r) => {
                if (r.title === "Quantity and batch" && !row.productId?.trim()) {
                  return null;
                }
                if (group.hasVariants && r.title === "Quantity and batch") {
                  return (
                    <div key={r.title} className="space-y-2">
                      {row.variantLoadStatus === "loading" && (
                        <p className="text-sm text-slate-500">Loading product variants…</p>
                      )}
                      {row.variantLoadStatus === "error" && (
                        <p className="text-sm text-red-600" role="alert">
                          {row.variantLoadError || "Product variants could not be loaded."}
                        </p>
                      )}
                      {row.variantLoadStatus !== "loading" &&
                        row.variantLoadStatus !== "error" && (
                        <ProductVariantPurchaseTable
                          rows={variantRows}
                          onChange={setItem}
                        />
                      )}
                    </div>
                  );
                }
                const rowKeys =
                  group.hasVariants && r.title === "Price and tax"
                    ? r.keys.filter(
                        (key) =>
                          key !== "purchaseRate" &&
                          key !== "taxAmount" &&
                          key !== "lineTotal",
                      )
                    : r.keys;
                return (
                <div key={r.title}>
                  <p className={ui.rowTitle}>{r.title}</p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 2xl:grid-cols-7">
                    {rowKeys.map((key) => {
                      const f = fields.get(key);
                      if (!f) return null;

                      const discountFromPercent = f.key === "discountAmount" && Number(row.discountPercentage) > 0;
                      const calculated = Boolean(f.computed) || discountFromPercent;
                      const readOnly = calculated || Boolean(f.generated);
                      const value = calculated ? (computed.items[i]?.[f.key] ?? "") : (row[f.key] ?? "");
                      const receivedQuantity = Number(row.receivedQuantity);
                      const serialInputCount =
                        Number.isInteger(receivedQuantity) && receivedQuantity > 0
                          ? receivedQuantity
                          : 0;
                      const serialNumbers = getSerialNumbers(row.serialNo);
                      const categoryId =
                        availableLookups.categories.find(
                          (option) => option.value === row.category || option.label === row.category,
                        )?.value ?? row.category;
                      const categoryOptions = availableLookups.categories;
                      const subcategoryOptions = availableLookups.subcategories.filter(
                        (option) => !option.parentId || option.parentId === categoryId,
                      );
                      const subcategoryId =
                        availableLookups.subcategories.find(
                          (option) =>
                            option.value === row.subcategory || option.label === row.subcategory,
                        )?.value ?? row.subcategory;
                      const variantTypeOptions = availableLookups.variantTypes.filter(
                        (option) => !option.parentId || option.parentId === subcategoryId,
                      );
                      const variantTypeId =
                        availableLookups.variantTypes.find(
                          (option) =>
                            option.value === row.variantType || option.label === row.variantType,
                        )?.value ?? row.variantType;
                      const variantValueOptions = availableLookups.variantValues.filter(
                        (option) => !option.parentId || option.parentId === variantTypeId,
                      );
                      const currentBinLocation = row.binLocationId?.trim();
                      const binLocationOptions =
                        currentBinLocation &&
                        !availableLookups.binLocations.some((option) => option.value === currentBinLocation)
                          ? [{ value: currentBinLocation, label: currentBinLocation }, ...availableLookups.binLocations]
                          : availableLookups.binLocations;
                      const lookupOptions =
                        f.key === "productId" ? availableLookups.products
                          : f.key === "unitId" ? availableLookups.units
                            : f.key === "category" ? categoryOptions
                          : f.key === "subcategory" ? subcategoryOptions
                            : f.key === "brand" ? availableLookups.brands
                              : f.key === "variantType" ? variantTypeOptions
                                : f.key === "variantValue" ? variantValueOptions
                                  : f.key === "binLocationId" ? binLocationOptions
                              : null;
                      const createKind = CREATE_KIND_BY_FIELD[f.key];

                      const changeLookup = (nextValue: string) => {
                        if (f.key === "productId") {
                          void loadProductVariants(nextValue, group.id);
                          return;
                        }
                        setGroupItem(f.key, nextValue);
                        if (f.key === "category") {
                          setGroupItem("subcategory", "");
                          if (!group.hasVariants) {
                            setGroupItem("variantType", "");
                            setGroupItem("variantValue", "");
                            setGroupItem("variantId", "");
                          }
                        } else if (f.key === "subcategory") {
                          if (!group.hasVariants) {
                            setGroupItem("variantType", "");
                            setGroupItem("variantValue", "");
                            setGroupItem("variantId", "");
                          }
                        } else if (f.key === "variantType") {
                          setGroupItem("variantValue", "");
                          setGroupItem("variantId", "");
                        } else if (f.key === "variantValue") {
                          const match = lookupOptions?.find(
                            (option) => option.value === nextValue,
                          );
                          setGroupItem("variantId", match?.value ?? "");
                        }
                      };

                      return (
                        f.key === "serialNo" ? (
                          <div key={f.key} className="col-span-2 min-w-0 space-y-3 sm:col-span-3 lg:col-span-5 2xl:col-span-10">
                            <fieldset>
                              <legend className={`${ui.label} mb-2`}>Serial numbers required?</legend>
                              <div className="flex gap-5">
                                {[
                                  { value: "yes", label: "Yes" },
                                  { value: "no", label: "No" },
                                ].map((choice) => (
                                  <label key={choice.value} className="flex items-center gap-2 text-sm text-slate-700">
                                    <input
                                      type="radio"
                                      name={`serial-tracking-${row._key}`}
                                      value={choice.value}
                                      checked={row.serialTracking === choice.value}
                                      onChange={() => {
                                        setGroupItem("serialTracking", choice.value);
                                        if (choice.value === "no") {
                                          setGroupItem("serialNo", "");
                                        } else {
                                          const values = Array.from(
                                            { length: serialInputCount },
                                            (_, index) => serialNumbers[index] ?? "",
                                          );
                                          setGroupItem("serialNo", serializeSerialNumbers(values));
                                        }
                                      }}
                                    />
                                    {choice.label}
                                  </label>
                                ))}
                              </div>
                            </fieldset>
                            {row.serialTracking === "yes" && (
                              serialInputCount > 0 ? (
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                  {Array.from({ length: serialInputCount }, (_, serialIndex) => (
                                    <label key={serialIndex} className="flex min-w-0 flex-col gap-1">
                                      <span className={ui.label}>Serial number {serialIndex + 1}</span>
                                      <input
                                        className={ui.inputSm}
                                        type="text"
                                        value={serialNumbers[serialIndex] ?? ""}
                                        autoComplete="off"
                                        aria-label={`Serial number ${serialIndex + 1}, item ${i + 1}`}
                                        onChange={(event) => {
                                          const nextSerialNumbers = Array.from(
                                            { length: serialInputCount },
                                            (_, index) =>
                                              index === serialIndex
                                                ? event.target.value
                                                : serialNumbers[index] ?? "",
                                          );
                                          setGroupItem("serialNo", serializeSerialNumbers(nextSerialNumbers));
                                        }}
                                      />
                                    </label>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-xs text-slate-500">Enter the received quantity to add one serial-number field per unit.</p>
                              )
                            )}
                          </div>
                        ) : lookupOptions ? (
                          <div key={f.key} className="relative">
                            <EditableLookupField
                              label={f.label}
                              value={value}
                              options={lookupOptions}
                              onChange={changeLookup}
                              ariaLabel={`${f.label}, item ${i + 1}`}
                              size="small"
                              required={SKU_REQUIRED.includes(f.key)}
                              allowCustomValue={f.key === "binLocationId"}
                              action={
                                createKind
                                  ? {
                                      label: `Add ${CREATE_FIELDS[createKind].label}`,
                                      onClick: () => setCreateTarget({ kind: createKind, itemIndex: i }),
                                    }
                                  : undefined
                              }
                              placeholder={
                                f.key === "subcategory" && !row.category
                                  ? "Select category first"
                                  : f.key === "productId" && lookups.loading
                                    ? "Loading products…"
                                    : f.key === "unitId" && lookups.loading
                                      ? "Loading units…"
                                  : f.key === "variantType" && !row.subcategory
                                    ? "Select subcategory first"
                                    : f.key === "variantValue" && !row.variantType
                                      ? "Select variant type first"
                                      : `Search or select ${f.label.toLocaleLowerCase()}`
                              }
                            />
                          </div>
                        ) : (
                          <label key={f.key} className="flex min-w-0 flex-col gap-1">
                            <span className={`${ui.label} truncate`} title={f.label}>
                              {f.label}
                              {SKU_REQUIRED.includes(f.key) && <span className="text-red-600"> *</span>}
                            </span>
                            <input
                              className={`${ui.inputSm} ${readOnly ? ui.inputReadOnly : ""}`}
                              type={f.type}
                              step={f.type === "number" ? "any" : undefined}
                              min={f.type === "number" ? 0 : undefined}
                              placeholder={f.generated ? "Auto" : undefined}
                              value={value}
                              readOnly={readOnly}
                              tabIndex={readOnly ? -1 : 0}
                              autoComplete="off"
                              aria-label={`${f.label}, item ${i + 1}`}
                              onChange={(e) => {
                                const nextValue = e.target.value;
                                setGroupItem(f.key, nextValue);
                                if (f.key === "receivedQuantity" && row.serialTracking === "yes") {
                                  const nextQuantity = Number(nextValue);
                                  const nextCount =
                                    Number.isInteger(nextQuantity) && nextQuantity > 0
                                      ? nextQuantity
                                      : 0;
                                  const nextSerialNumbers = Array.from(
                                    { length: nextCount },
                                    (_, index) => serialNumbers[index] ?? "",
                                  );
                                  setGroupItem(
                                    "serialNo",
                                    serializeSerialNumbers(nextSerialNumbers),
                                  );
                                }
                              }}
                            />
                          </label>
                        )
                      );
                    })}
                  </div>
                </div>
                );
              })}
            </div>
            </article>
          );
        })}
      </div>

      <div className="border-t border-slate-200 p-4">
        <button
          type="button"
          onClick={addItem}
          className="w-full rounded-lg border border-dashed border-slate-300 py-3 text-sm font-medium text-slate-600 transition-colors hover:border-primary hover:text-primary"
        >
          + Add another item
        </button>
      </div>

      <Dialog
        open={Boolean(createTarget)}
        onOpenChange={(open) => {
          if (!open) setCreateTarget(null);
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {createTarget ? `Add ${CREATE_FIELDS[createTarget.kind].label}` : "Add item detail"}
            </DialogTitle>
            <DialogDescription>
              Create and select a new {createTarget ? CREATE_FIELDS[createTarget.kind].label : "item detail"}.
            </DialogDescription>
          </DialogHeader>
          {createTarget?.kind === "product" && (
            <ItemForm onCreated={handleCreatedOption} onCancel={() => setCreateTarget(null)} />
          )}
          {createTarget?.kind === "category" && (
            <CategoryForm
              defaultCategoryType="PRODUCT"
              onCreated={handleCreatedOption}
              onCancel={() => setCreateTarget(null)}
            />
          )}
          {createTarget?.kind === "subcategory" && (
            <SubCategoryForm
              defaultCategoryId={createCategoryId}
              onCreated={handleCreatedOption}
              onCancel={() => setCreateTarget(null)}
            />
          )}
          {createTarget?.kind === "brand" && (
            <BrandForm onCreated={handleCreatedOption} onCancel={() => setCreateTarget(null)} />
          )}
          {createTarget?.kind === "variantType" && (
            <VariantTypeForm
              defaultSubcategoryId={createSubcategoryId}
              onCreated={handleCreatedOption}
              onCancel={() => setCreateTarget(null)}
            />
          )}
          {createTarget?.kind === "variantValue" && (
            <VariantValueForm
              defaultVariantTypeId={createVariantTypeId}
              onCreated={handleCreatedOption}
              onCancel={() => setCreateTarget(null)}
            />
          )}
          {createTarget?.kind === "unit" && (
            <UnitForm onCreated={handleCreatedOption} onCancel={() => setCreateTarget(null)} />
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
