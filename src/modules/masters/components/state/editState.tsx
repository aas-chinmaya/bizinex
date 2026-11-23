"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Switch,
} from "@/components/ui";
import type { State, StateDetailsInput } from "@/modules/masters/types";
import { stateSchema } from "@/modules/masters/validation";

interface EditStateProps {
  open: boolean;
  state: State | null;
  countryName: string;
  isSaving: boolean;
  onClose: () => void;
  onSave: (id: string, details: StateDetailsInput) => Promise<void>;
}

export default function EditState({
  open,
  state,
  countryName,
  isSaving,
  onClose,
  onSave,
}: EditStateProps) {
  const [name, setName] = useState("");
  const [stateCode, setStateCode] = useState("");
  const [isUnionTerritory, setIsUnionTerritory] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setName(state?.name ?? "");
    setStateCode(state?.stateCode ?? "");
    setIsUnionTerritory(state?.isUnionTerritory ?? false);
    setError("");
  }, [state, open]);

  const close = () => {
    setError("");
    onClose();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!state) {
      setError("Select a state to edit.");
      return;
    }
    const result = stateSchema.safeParse({
      name,
      countryId: state.countryId,
      stateCode,
      isUnionTerritory,
    });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Enter a valid state name.");
      return;
    }

    try {
      await onSave(state.id, {
        name: result.data.name,
        stateCode: result.data.stateCode,
        isUnionTerritory: result.data.isUnionTerritory,
      });
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Failed to update state.");
    }
  };

  return (
    <Modal open={open} onOpenChange={(nextOpen) => !nextOpen && close()}>
      <ModalContent className="max-w-md">
        <ModalHeader>
          <ModalTitle>Edit State</ModalTitle>
          <ModalDescription>
            Update the state or region in {countryName || "the selected country"}.
          </ModalDescription>
        </ModalHeader>

        <form onSubmit={submit}>
          <ModalBody className="space-y-4">
            <div>
              <label htmlFor="edit-state-name" className="mb-1 block text-sm font-medium text-gray-700">
                State name
              </label>
              <input
                id="edit-state-name"
                autoFocus
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label htmlFor="edit-state-code" className="mb-1 block text-sm font-medium text-gray-700">
                State code
              </label>
              <input
                id="edit-state-code"
                value={stateCode}
                onChange={(event) => setStateCode(event.target.value)}
                placeholder="Enter state code"
                maxLength={10}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-gray-700">Union territory</p>
                <p className="text-xs text-gray-500">Mark this state as a union territory.</p>
              </div>
              <Switch
                checked={isUnionTerritory}
                onCheckedChange={setIsUnionTerritory}
                aria-label="Union territory"
              />
            </div>
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          </ModalBody>

          <ModalFooter>
            <Button type="button" variant="secondary" onClick={close}>Cancel</Button>
            <Button type="submit" disabled={isSaving || !state}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
