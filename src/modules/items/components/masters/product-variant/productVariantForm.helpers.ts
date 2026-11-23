import type {
  CreateProductVariantPayload,
  ProductVariantRecord,
  ProductVariantTypeOption,
  ProductVariantValueOption,
} from "../../../types";

interface SelectionInput {
  rowId: number;
  typeId: string;
  valueIds: string[];
}

export const getProductVariantErrorMessage = (
  error: unknown,
  fallback = "Could not load product and variant options.",
) => {
  if (error && typeof error === "object" && "response" in error) {
    const response = error.response;
    if (
      response &&
      typeof response === "object" &&
      "data" in response &&
      response.data &&
      typeof response.data === "object" &&
      "message" in response.data &&
      typeof response.data.message === "string"
    ) {
      return response.data.message;
    }
  }
  if (error instanceof Error) return error.message;
  return fallback;
};

export const buildEditSelections = (
  records: ProductVariantRecord[],
  types: ProductVariantTypeOption[],
  values: ProductVariantValueOption[],
): SelectionInput[] => {
  const groupedValues = new Map<string, Set<string>>();

  for (const record of records) {
    for (const attribute of record.attributes) {
      const type =
        types.find((item) => item.id === attribute.attributeId) ??
        types.find((item) => item.variantTypeName === attribute.name);
      const value =
        values.find((item) => item.id === attribute.attributeValueId) ??
        (type
          ? values.find(
              (item) =>
                item.variantTypeId === type.id &&
                item.value === attribute.value,
            )
          : undefined);

      if (!type || !value) {
        throw new Error(
          `Could not match the existing "${attribute.name}" value "${attribute.value}" to the variant masters.`,
        );
      }

      const selectedValues = groupedValues.get(type.id) ?? new Set<string>();
      selectedValues.add(value.id);
      groupedValues.set(type.id, selectedValues);
    }
  }

  return Array.from(groupedValues, ([typeId, valueIds], index) => ({
    rowId: index + 1,
    typeId,
    valueIds: Array.from(valueIds),
  }));
};

export const buildProductVariantPayload = (
  selections: SelectionInput[],
  types: ProductVariantTypeOption[],
  values: ProductVariantValueOption[],
): CreateProductVariantPayload => {
  const attributes: CreateProductVariantPayload["attributes"] = [];

  for (const selection of selections) {
    const selectedType = types.find((type) => type.id === selection.typeId);
    const selectedValues = selection.valueIds
      .map((valueId) => values.find((value) => value.id === valueId))
      .filter(
        (value): value is ProductVariantValueOption => value !== undefined,
      );
    if (!selectedType || selectedValues.length !== selection.valueIds.length) {
      throw new Error(
        "A selected variant type or value is no longer available. Please review your selections.",
      );
    }
    attributes.push({
      name: selectedType.variantTypeName,
      values: selectedValues.map((value) => value.value),
    });
  }

  const variants = attributes.reduce<CreateProductVariantPayload["variants"]>(
    (combinations, attribute) =>
      combinations.flatMap((combination) =>
        attribute.values.map((value) => ({
          attributes: [
            ...combination.attributes,
            { attributeName: attribute.name, value },
          ],
        })),
      ),
    [{ attributes: [] }],
  );

  return { attributes, variants };
};
