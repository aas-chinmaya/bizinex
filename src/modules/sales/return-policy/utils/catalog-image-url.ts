export function catalogImageUrl(value?: string | null): string | undefined {
  const source = value?.trim();
  if (!source) return undefined;
  if (/^https?:\/\//i.test(source)) return source;

  const path = source.replace(/\\/g, "/").replace(/^\/+/, "").replace(/^(uploads\/)+/i, "");
  if (!path || path.split("/").includes("..") || /^[\w+.-]+:/.test(path)) return undefined;
  const uploadPath = "/uploads/" + path;
  const base = process.env.NEXT_PUBLIC_API_URL;
  return base && /^https?:\/\//i.test(base) ? new URL(uploadPath, base).href : uploadPath;
}
