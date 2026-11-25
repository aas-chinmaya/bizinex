export function parseDays(value: string): number | undefined {
  const days = Number(value);
  return value.trim() !== "" && Number.isInteger(days) && days >= 0 ? days : undefined;
}
