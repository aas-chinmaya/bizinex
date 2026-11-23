export interface CreatedLookupOption {
  value: string;
  label: string;
  parentId?: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

export const getCreatedEntityId = (
  response: unknown,
  idKeys: readonly string[],
): string | undefined => {
  let current: unknown = response;

  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(current)) current = current[0];
    if (!isRecord(current)) return undefined;
    const record = current;

    const id = [...idKeys, "_id"]
      .map((key) => record[key])
      .find(
        (value) =>
          (typeof value === "string" || typeof value === "number") &&
          String(value).trim().length > 0,
      );
    if (id !== undefined && String(id).trim()) return String(id);

    current = record.data ?? record.result ?? record.item ?? record.record;
  }

  return undefined;
};
