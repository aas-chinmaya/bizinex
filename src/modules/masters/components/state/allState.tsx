"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import { Button, Switch } from "@/components/ui";
import type { Country, CreateStateInput, State, StateDetailsInput } from "@/modules/masters/types";
import AddState from "./addState";
import EditState from "./editState";
import DeleteState from "./deleteState";

interface AllStateProps {
  country: Country | null;
  states: State[];
  isLoading: boolean;
  error: string;
  onReload: () => void;
  onCreate: (state: CreateStateInput) => Promise<void>;
  onUpdate: (id: string, details: StateDetailsInput) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export default function AllState({
  country,
  states,
  isLoading,
  error,
  onReload,
  onCreate,
  onUpdate,
  onDelete,
}: AllStateProps) {
  const [showModal, setShowModal] = useState(false);
  const [stateSearch, setStateSearch] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [editStateTarget, setEditStateTarget] = useState<State | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<State | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const countryId = country?.id;
  const countryStates = useMemo(
    () => states.filter((state) => String(state.countryId) === String(countryId)),
    [states, countryId],
  );
  const filteredStates = useMemo(() => {
    const search = stateSearch.trim().toLowerCase();
    if (!search) return countryStates;
    return countryStates.filter((state) => state.name.toLowerCase().includes(search));
  }, [countryStates, stateSearch]);

  const handleCreate = async (state: CreateStateInput) => {
    setIsSaving(true);
    try {
      await onCreate(state);
      setShowModal(false);
    } finally {
      setIsSaving(false);
    }
  };

  const saveState = async (id: string, details: StateDetailsInput) => {
    setIsSaving(true);
    try {
      await onUpdate(id, details);
      setEditStateTarget(null);
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await onDelete(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-lg">
      <div className="border-b border-gray-200 p-6">
        <h2 className="mb-2 text-2xl font-bold text-gray-900">States</h2>
        <p className="mb-4 text-sm text-gray-600">
          {country ? `Selected: ${country.name}` : "Select a country to see states"}
        </p>
        <div className="flex gap-3">
          <div className="relative min-w-0 flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <label htmlFor="state-search" className="sr-only">Search states</label>
            <input
              id="state-search"
              type="search"
              value={stateSearch}
              onChange={(event) => setStateSearch(event.target.value)}
              placeholder="Search states..."
              disabled={!country}
              className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-primary disabled:bg-gray-100"
            />
          </div>
          {country && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onReload}
              disabled={isLoading}
              aria-label="Refresh states"
              className="shrink-0"
            >
              <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
            </Button>
          )}
          <Button
            type="button"
            onClick={() => setShowModal(true)}
            disabled={!country}
            className="flex shrink-0 items-center gap-2"
          >
            <Plus size={18} />
            Add State
          </Button>
        </div>
      </div>

      {!country ? (
        <div className="min-h-72 p-10 text-center text-sm text-gray-500">
          Select a country to view states
        </div>
      ) : error ? (
        <div className="min-h-72 p-10 text-center">
          <p role="alert" className="mb-3 text-sm text-red-600">{error}</p>
          <Button type="button" variant="outline" size="sm" onClick={onReload}>Try again</Button>
        </div>
      ) : isLoading ? (
        <div className="min-h-72 p-10 text-center text-sm text-gray-500">Loading states...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead className="border-b border-gray-200 bg-gray-100">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">State name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">State code</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">Union territory</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredStates.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-sm text-gray-500">
                    {countryStates.length === 0
                      ? `No states found for ${country.name}. Add the first one.`
                      : "No states match your search."}
                  </td>
                </tr>
              ) : filteredStates.map((state) => (
                <tr key={state.id} className="border-b border-gray-200 transition last:border-0 hover:bg-gray-50">
                  <td className="px-6 py-5 text-sm text-gray-900">{state.name}</td>
                  <td className="px-6 py-5 text-sm text-gray-900">{state.stateCode || "—"}</td>
                  <td className="px-6 py-5">
                    <div className="flex items-center justify-center gap-2">
                      <Switch
                        checked={state.isUnionTerritory ?? false}
                        disabled
                        aria-label={`${state.name} ${state.isUnionTerritory ? "is" : "is not"} a union territory`}
                      />
                      <span className="text-sm text-gray-600">
                        {state.isUnionTerritory ? "Yes" : "No"}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2">
                      <button type="button" title="Edit state" aria-label={`Edit ${state.name}`} onClick={() => setEditStateTarget(state)} className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50">
                        <Pencil size={17} />
                      </button>
                      <button type="button" title="Delete state" aria-label={`Delete ${state.name}`} onClick={() => setDeleteTarget(state)} className="rounded-lg p-2 text-red-600 transition hover:bg-red-50">
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AddState
        open={showModal}
        country={country}
        onClose={() => setShowModal(false)}
        onSubmit={handleCreate}
        isSaving={isSaving}
      />
      <EditState
        open={editStateTarget !== null}
        state={editStateTarget}
        countryName={country?.name ?? ""}
        isSaving={isSaving}
        onClose={() => setEditStateTarget(null)}
        onSave={saveState}
      />
      <DeleteState
        open={deleteTarget !== null}
        name={deleteTarget?.name ?? ""}
        loading={isDeleting}
        onConfirm={() => { void confirmDelete().catch(() => undefined); }}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}