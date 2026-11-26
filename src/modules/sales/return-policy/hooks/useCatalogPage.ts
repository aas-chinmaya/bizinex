"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchCatalogPage, type CatalogPage } from "../api/catalog-picker.api";
import type { RuleKind } from "../types";

export function useCatalogPage(kind: RuleKind, page: number, limit: number, search: string, enabled: boolean) {
  const request = useMemo(() => enabled ? { kind, page, limit, search } : null, [kind, page, limit, search, enabled]);
  const [result, setResult] = useState<{ request: NonNullable<typeof request>; data: CatalogPage | null }>();

  useEffect(() => {
    if (!request) return;
    let active = true;

    fetchCatalogPage(request).then(
      (data) => { if (active) setResult({ request, data }); },
      () => { if (active) setResult({ request, data: null }); },
    );

    return () => { active = false; };
  }, [request]);

  const current = result?.request === request ? result : undefined;
  const previousPage = request && result?.request.kind === kind &&
    result.request.limit === limit && result.request.search === search
    ? result.data
    : undefined;

  return {
    data: current?.data,
    pageInfo: current ? current.data : previousPage,
    loading: !current,
    unavailable: current?.data === null,
  };
}
