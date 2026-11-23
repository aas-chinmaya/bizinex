"use client";

import { useState, type FormEvent } from "react";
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
import { stateSchema } from "@/modules/masters/validation";
import type { Country, CreateStateInput } from "@/modules/masters/types";

interface AddStateProps {
  open: boolean;
  country: Country | null;
  onClose: () => void;
  onSubmit: (state: CreateStateInput) => Promise<void>;
  isSaving: boolean;
}

export default function AddState({ open, country, onClose, onSubmit, isSaving }: AddStateProps) {
  const [name, setName] = useState("");
  const [stateCode, setStateCode] = useState("");
  const [isUnionTerritory, setIsUnionTerritory] = useState(false);
  const [error, setError] = useState("");

  const close = () => {
    setName("");
    setStateCode("");
    setIsUnionTerritory(false);
    setError("");
    onClose();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = stateSchema.safeParse({
      name,
      countryId: country?.id,
      stateCode,
      isUnionTerritory,
    });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Enter valid state details.");
      return;
    }

    try {
      await onSubmit(result.data);
      setName("");
      setStateCode("");
      setIsUnionTerritory(false);
      setError("");
    } catch (submitErrorValue) {
      setError(submitErrorValue instanceof Error ? submitErrorValue.message : "Failed to save state.");
    }
  };

  return (
    <Modal open={open} onOpenChange={(nextOpen) => !nextOpen && close()}>
      <ModalContent className="max-w-md">
        <ModalHeader>
          <ModalTitle>Add State</ModalTitle>
          <ModalDescription>Add a state or region to {country?.name}.</ModalDescription>
        </ModalHeader>

        <form onSubmit={submit}>
          <ModalBody className="space-y-4">
            <div>
              <label htmlFor="state-name" className="mb-1 block text-sm font-medium text-gray-700">State name</label>
              <input
                id="state-name"
                autoFocus
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter state name"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label htmlFor="state-code" className="mb-1 block text-sm font-medium text-gray-700">
                State code
              </label>
              <input
                id="state-code"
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
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save State"}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}