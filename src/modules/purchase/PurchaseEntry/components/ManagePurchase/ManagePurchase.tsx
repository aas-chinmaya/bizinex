"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Banknote, FileStack, Wallet } from "lucide-react";
import { usePurchase } from "../../hooks/usePurchase";
import { exportPurchaseListToExcel } from "../../services/purchaseExcel.service";
import type { PurchaseEntry, ViewMode } from "../../types/purchase.types";
import { getErrorMessage } from "../../services/purchase.service";
import { formatMoney, toNumber } from "../../utils/format";
import { ui } from "../../utils/ui";
import { useAppSelector } from "@/store/hooks";
import { usePurchaseLookups } from "../../hooks/usePurchaseLookups";
import PurchaseEditor from "../PurchaseEntry/PurchaseEditor";
import CardView from "./CardView";
import DetailView from "./DetailView";
import EditModal from "./EditModal";
import TableView from "./TableView";

interface Props {
  initialView?: ViewMode;
  inlineCreate?: boolean;
}

const VIEWS: { mode: ViewMode; label: string }[] = [
  { mode: "table", label: "Table" },
  { mode: "cards", label: "Cards" },
  { mode: "detail", label: "Detail" },
];

const includes = (v: unknown, q: string) => String(v ?? "").toLowerCase().includes(q);

/** Manage purchases in table, card, or detail view. */
export default function ManagePurchase({ initialView, inlineCreate = false }: Props = {}) {
  const {
    list,
    loading,
    error,
    viewMode,
    loadAll,
    changeView,
    dismissError,
    addToInventory,
    markEntryInventoryComplete,
  } = usePurchase();
  const purchaseLookups = usePurchaseLookups();
  const user = useAppSelector((state) => state.auth.user);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<PurchaseEntry | null>(null);
  const [adding, setAdding] = useState(false);
  const [detailKey, setDetailKey] = useState(0);
  const [selectedDetailId, setSelectedDetailId] = useState<string | null>(null);
  const [addingInventoryId, setAddingInventoryId] = useState<string | null>(null);
  const [inventoryNotice, setInventoryNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const selectedTenantId =
    String(user?.selectedTenantId ?? "").trim() ||
    String(user?.tenantId ?? "").trim();
  const selectedBranchId = String(user?.selectedBranchId ?? "").trim();
  const contextKey = `${user?.id ?? ""}:${selectedTenantId}:${selectedBranchId}`;

  const handleAddToInventory = async (entry: PurchaseEntry) => {
    if (addingInventoryId || entry.status?.toUpperCase() === "COMPLETED") return;

    setAddingInventoryId(entry.id);
    setInventoryNotice(null);
    try {
      await addToInventory(entry.id);
      await loadAll(contextKey, true);
      markEntryInventoryComplete(entry.id);
      setInventoryNotice({ kind: "ok", text: "Purchase added to inventory." });
    } catch (requestError) {
      setInventoryNotice({ kind: "error", text: getErrorMessage(requestError) });
    } finally {
      setAddingInventoryId(null);
    }
  };

  const handleView = (entry: PurchaseEntry) => {
    setSelectedDetailId(entry.id);
    setDetailKey((key) => key + 1);
    changeView("detail");
  };

  useEffect(() => {
    void loadAll(contextKey);
  }, [contextKey, loadAll]);

  useEffect(() => {
    if (initialView) changeView(initialView);
  }, [initialView, changeView]);

  const entries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((e) => {
      const header = [
        e.invoiceNumber,
        e.referenceNo,
        purchaseLookups.vendorLabel(e.vendorId),
        purchaseLookups.branchLabel(e.branchId),
        purchaseLookups.tenantLabel(e.tenantId),
      ].some((v) => includes(v, q));
      const items = (e.items ?? []).some((it) =>
        [
          it.sku,
          purchaseLookups.lookupLabel(purchaseLookups.products, it.productId),
          purchaseLookups.lookupLabel(purchaseLookups.categories, it.category),
          purchaseLookups.lookupLabel(purchaseLookups.subcategories, it.subcategory),
          purchaseLookups.lookupLabel(purchaseLookups.brands, it.brand),
          purchaseLookups.lookupLabel(purchaseLookups.variantTypes, it.variantType),
          purchaseLookups.lookupLabel(purchaseLookups.variantValues, it.variantValue),
        ].some((v) => includes(v, q)),
      );
      return header || items;
    });
  }, [list, purchaseLookups, query]);

  const totalValue = list.reduce((sum, e) => sum + toNumber(e.grandTotal), 0);
  const totalBalance = list.reduce((sum, e) => sum + toNumber(e.balanceAmount), 0);

  const stats = [
    { label: "Purchase entries", value: String(list.length) },
    { label: "Total purchase value", value: formatMoney(totalValue) },
    { label: "Outstanding balance", value: formatMoney(totalBalance), accent: true },
  ];
  const statIcons = [FileStack, Banknote, Wallet];

  return (
    <div className="mx-auto max-w-[1600px]">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className={ui.pageTitle}>Manage purchases</h2>
          <p className={ui.pageSub}>Review supplier invoices, items and outstanding balances.</p>
        </div>
        {inlineCreate ? (
          <button
            type="button"
            className={ui.btnPrimary}
            onClick={() => setAdding((current) => !current)}
          >
            {adding ? "Close new entry" : "+ Add purchase entry"}
          </button>
        ) : (
          <Link href="/purchase/entry" className={ui.btnPrimary}>
            + New purchase
          </Link>
        )}
      </header>

      {inlineCreate && adding && (
        <section className={`${ui.card} mb-5 p-5`} aria-label="Add purchase entry">
          <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Add purchase entry</h3>
              <p className={ui.pageSub}>Enter the invoice and received items without leaving this page.</p>
            </div>
            <button type="button" className={ui.btn} onClick={() => setAdding(false)}>
              Cancel
            </button>
          </header>
          <PurchaseEditor
            onCancel={() => setAdding(false)}
            onSaved={() => {
              setDetailKey((key) => key + 1);
              void loadAll(contextKey);
            }}
          />
        </section>
      )}

      <section className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3" aria-label="Overview">
        {stats.map((s, index) => {
          const Icon = statIcons[index];
          return (
          <div key={s.label} className={`${ui.card} flex items-center justify-between gap-4 p-5 shadow-sm`}>
            <div>
              <p className="text-sm font-medium text-slate-500">{s.label}</p>
              <p className={`mt-1 text-2xl font-bold tabular-nums ${s.accent ? "text-primary" : "text-slate-900"}`}>{s.value}</p>
            </div>
            <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${s.accent ? "bg-primary/10 text-primary" : "bg-slate-100 text-slate-600"}`}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          );
        })}
      </section>

      <section className={`${ui.card} overflow-hidden shadow-sm`} aria-label="Purchase entries">
        <div className="flex flex-col gap-3 border-b border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
          <input
            className={`${ui.input} lg:max-w-md`}
            type="search"
            placeholder="Search invoice, vendor, product or SKU"
            aria-label="Search purchase entries"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1" role="group" aria-label="Change view">
              {VIEWS.map((v) => (
                <button
                  key={v.mode}
                  type="button"
                  aria-pressed={viewMode === v.mode}
                  onClick={() => {
                    setSelectedDetailId(null);
                    setDetailKey((key) => key + 1);
                    changeView(v.mode);
                  }}
                  className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
                    viewMode === v.mode ? "bg-primary text-white shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
            <button type="button" className={ui.btn} onClick={() => loadAll(contextKey, true)} disabled={loading}>
              {loading ? "Refreshing…" : "Refresh"}
            </button>
            <button
              type="button"
              className={ui.btn}
              disabled={entries.length === 0}
              onClick={() => exportPurchaseListToExcel(entries)}
            >
              Export Excel
            </button>
          </div>
        </div>

        <div className="space-y-3 p-4 sm:p-5">
          {inventoryNotice && (
            <div className={inventoryNotice.kind === "ok" ? ui.noticeOk : ui.noticeError} role={inventoryNotice.kind === "error" ? "alert" : "status"}>
              {inventoryNotice.text}
            </div>
          )}
          {error && (
            <div className={ui.noticeError} role="alert">
              {error}{" "}
              <button type="button" className={ui.link} onClick={dismissError}>
                Dismiss
              </button>
            </div>
          )}

          <p className="text-sm text-slate-500">
            Showing <strong className="text-slate-800">{entries.length}</strong> of{" "}
            <strong className="text-slate-800">{list.length}</strong> entries
          </p>

          {loading && list.length === 0 ? (
            <p className={ui.empty}>Loading purchases…</p>
          ) : entries.length === 0 ? (
            <p className={ui.empty}>
              {list.length === 0 ? "No purchase entries yet. Create a new purchase to get started." : "No entries match your search."}
            </p>
          ) : viewMode === "table" ? (
            <TableView entries={entries} onEdit={setEditing} onView={handleView} onAddToInventory={handleAddToInventory} addingInventoryId={addingInventoryId} lookups={purchaseLookups} />
          ) : viewMode === "cards" ? (
            <CardView entries={entries} onEdit={setEditing} onAddToInventory={handleAddToInventory} addingInventoryId={addingInventoryId} lookups={purchaseLookups} />
          ) : (
            <DetailView key={detailKey} entries={entries} initialSelectedId={selectedDetailId ?? undefined} onEdit={setEditing} onAddToInventory={handleAddToInventory} addingInventoryId={addingInventoryId} lookups={purchaseLookups} />
          )}
        </div>
      </section>

      {editing && <EditModal entry={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
