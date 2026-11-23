"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus, X } from "lucide-react";
import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui";
import type { Country } from "@/modules/masters/types";
import { countrySchema } from "@/modules/masters/validation";

interface EditCountryProps {
  open: boolean;
  country: Country | null;
  isSaving: boolean;
  onClose: () => void;
  onSave: (country: Country, values: { name: string; code: string; flag?: File }) => Promise<void>;
}

const MAX_FLAG_SIZE = 5 * 1024 * 1024;
const ACCEPTED_FLAG_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function EditCountry({ open, country, isSaving, onClose, onSave }: EditCountryProps) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [flag, setFlag] = useState<File | null>(null);
  const [flagPreviewUrl, setFlagPreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    setName(country?.name ?? "");
    setCode(country?.code ?? "");
    setFlag(null);
    setErrors({});
    setSubmitError("");
  }, [country, open]);

  useEffect(() => {
    if (!flag) {
      setFlagPreviewUrl(null);
      return;
    }

    const previewUrl = URL.createObjectURL(flag);
    setFlagPreviewUrl(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [flag]);

  const handleFlagChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    setSubmitError("");

    if (!file) return;
    if (!ACCEPTED_FLAG_TYPES.includes(file.type)) {
      setFlag(null);
      setErrors({ flag: ["Choose a JPG, PNG, or WEBP image."] });
      return;
    }
    if (file.size > MAX_FLAG_SIZE) {
      setFlag(null);
      setErrors({ flag: ["The flag image must be 5 MB or smaller."] });
      return;
    }

    setErrors((current) => {
      const { flag: _flagError, ...remaining } = current;
      return remaining;
    });
    setFlag(file);
  };

  const close = () => {
    setFlag(null);
    setErrors({});
    setSubmitError("");
    onClose();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = countrySchema.safeParse({ name, code });
    const validationErrors: Record<string, string[]> = {};
    if (!result.success) Object.assign(validationErrors, result.error.flatten().fieldErrors);
    setErrors(validationErrors);
    setSubmitError("");

    if (!result.success || Object.keys(validationErrors).length > 0) return;
    if (!country) {
      setSubmitError("Select a country to edit.");
      return;
    }

    try {
      await onSave(country, { ...result.data, flag: flag ?? undefined });
      setFlag(null);
      setErrors({});
      setSubmitError("");
    } catch (saveError) {
      setSubmitError(saveError instanceof Error ? saveError.message : "Failed to update country.");
    }
  };

  return (
    <Modal open={open} onOpenChange={(nextOpen) => !nextOpen && close()}>
      <ModalContent className="max-w-md">
        <ModalHeader>
          <ModalTitle>Edit Country</ModalTitle>
          <ModalDescription>Update the country details and replace its flag if needed.</ModalDescription>
        </ModalHeader>

        <form onSubmit={submit}>
          <ModalBody className="space-y-4">
            <div>
              <label htmlFor="edit-country-name" className="mb-1 block text-sm font-medium text-gray-700">
                Country name
              </label>
              <input
                id="edit-country-name"
                autoFocus
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. India"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 outline-none focus:ring-2 focus:ring-primary"
                required
              />
              {errors.name?.[0] && <p className="mt-1 text-sm text-red-600">{errors.name[0]}</p>}
            </div>

            <div>
              <label htmlFor="edit-country-code" className="mb-1 block text-sm font-medium text-gray-700">
                Country code
              </label>
              <input
                id="edit-country-code"
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 3))}
                placeholder="e.g. 91"
                inputMode="numeric"
                maxLength={3}
                pattern="[1-9][0-9]{0,2}"
                autoComplete="off"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 outline-none focus:ring-2 focus:ring-primary"
                required
              />
              {errors.code?.[0] && <p className="mt-1 text-sm text-red-600">{errors.code[0]}</p>}
            </div>

            <div>
              <span className="mb-1 block text-sm font-medium text-gray-700">Country flag</span>
              <div className="flex items-center gap-3">
                <label
                  htmlFor="edit-country-flag"
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  <ImagePlus size={17} />
                  {flag ? "Change image" : "Choose image"}
                </label>
                <input
                  id="edit-country-flag"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFlagChange}
                  className="sr-only"
                />
                {(flag || country?.flagUrl) && (
                  <div className="flex min-w-0 items-center gap-2">
                    {(flagPreviewUrl || country?.flagUrl) && (
                      <img
                        src={flagPreviewUrl ?? country?.flagUrl ?? ""}
                        alt={flag ? "Selected country flag preview" : `${country?.name} flag`}
                        className="h-8 w-11 rounded border border-gray-200 object-cover"
                      />
                    )}
                    {flag && (
                      <>
                        <span className="max-w-36 truncate text-sm text-gray-600">{flag.name}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setFlag(null);
                            setErrors((current) => {
                              const { flag: _flagError, ...remaining } = current;
                              return remaining;
                            });
                          }}
                          className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                          aria-label="Remove selected flag image"
                        >
                          <X size={16} />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
              <p className="mt-1 text-xs text-gray-500">JPG, PNG, or WEBP; maximum 5 MB.</p>
              {errors.flag?.[0] && <p className="mt-1 text-sm text-red-600">{errors.flag[0]}</p>}
            </div>

            {submitError && <p role="alert" className="text-sm text-red-600">{submitError}</p>}
          </ModalBody>

          <ModalFooter>
            <Button type="button" variant="secondary" onClick={close}>Cancel</Button>
            <Button type="submit" disabled={isSaving || !country}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
