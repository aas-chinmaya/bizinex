"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";

interface Props {
  visible: boolean;
  onUpdate: () => void;
  onDismiss: () => void;
}

export default function UpdatePrompt({ visible, onUpdate, onDismiss }: Props) {
  const [showConfirm, setShowConfirm] = useState(false);

  if (!visible) return null;

  const handleUpdateClick = () => {
    setShowConfirm(true);
  };

  const handleConfirmUpdate = () => {
    setShowConfirm(false);
    onUpdate();
  };

  return (
    <>
      {/* Update available banner */}
      <div
        role="alert"
        className="fixed bottom-4 right-4 z-50 flex max-w-sm items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-lg"
      >
        <RefreshCw className="size-4 shrink-0 text-blue-600" />
        <p className="text-slate-700">A new version of Biznex is available.</p>
        <button
          type="button"
          onClick={handleUpdateClick}
          className="rounded-md bg-blue-600 px-3 py-1 font-medium text-white hover:bg-blue-700"
        >
          Update
        </button>
        <button
          type="button"
          onClick={onDismiss}
          className="text-slate-500 hover:text-slate-700"
        >
          Later
        </button>
      </div>

      {/* Confirmation modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
            <h3 className="text-base font-semibold text-slate-900">
              Update Biznex?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Updating will reload this page. Any unsaved changes will be lost.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmUpdate}
                className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                Update now
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}