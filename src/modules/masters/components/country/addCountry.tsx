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
import { countrySchema } from "@/modules/masters/validation";

interface AddCountryProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (country: { name: string; code: string; flag: File }) => Promise<void>;
  isSaving: boolean;
}

const emptyForm = { name: "", code: "" };
const MAX_FLAG_SIZE = 5 * 1024 * 1024;
const ACCEPTED_FLAG_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function AddCountry({ open, onClose, onSubmit, isSaving }: AddCountryProps) {
  const [form, setForm] = useState(emptyForm);
  const [flagFile, setFlagFile] = useState<File | null>(null);
  const [flagPreviewUrl, setFlagPreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (!flagFile) {
      setFlagPreviewUrl(null);
      return;
    }

    const previewUrl = URL.createObjectURL(flagFile);
    setFlagPreviewUrl(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [flagFile]);

  const close = () => {
    setForm(emptyForm);
    setFlagFile(null);
    setErrors({});
    setSubmitError("");
    onClose();
  };

  const handleFlagChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    setSubmitError("");

    if (!file) return;
    if (!ACCEPTED_FLAG_TYPES.includes(file.type)) {
      setFlagFile(null);
      setErrors({ flag: ["Choose a JPG, PNG, or WEBP image."] });
      return;
    }
    if (file.size > MAX_FLAG_SIZE) {
      setFlagFile(null);
      setErrors({ flag: ["The flag image must be 5 MB or smaller."] });
      return;
    }

    setErrors((current) => {
      const { flag: _flagError, ...remaining } = current;
      return remaining;
    });
    setFlagFile(file);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = countrySchema.safeParse(form);
    const validationErrors: Record<string, string[]> = {};
    if (!result.success) Object.assign(validationErrors, result.error.flatten().fieldErrors);
    if (!flagFile) validationErrors.flag = ["Choose a flag image to upload."];
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0 || !result.success || !flagFile) {
      return;
    }

    try {
      await onSubmit({ ...result.data, flag: flagFile });
      setForm(emptyForm);
      setFlagFile(null);
      setErrors({});
      setSubmitError("");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Failed to save country.");
    }
  };

  return (
    <Modal open={open} onOpenChange={(nextOpen) => !nextOpen && close()}>
      <ModalContent className="max-w-md">
        <ModalHeader>
          <ModalTitle>Add Country</ModalTitle>
          <ModalDescription>Add a country, numeric dialing code, and flag image.</ModalDescription>
        </ModalHeader>

        <form onSubmit={submit}>
          <ModalBody className="space-y-4">
            <div>
              <label htmlFor="country-name" className="mb-1 block text-sm font-medium text-gray-700">
                Country name
              </label>
              <input
                id="country-name"
                autoFocus
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="e.g. India"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 outline-none focus:ring-2 focus:ring-primary"
                required
              />
              {errors.name?.[0] && <p className="mt-1 text-sm text-red-600">{errors.name[0]}</p>}
            </div>

            <div>
              <label htmlFor="country-code" className="mb-1 block text-sm font-medium text-gray-700">Country code</label>
              <input
                id="country-code"
                value={form.code}
                onChange={(event) => setForm({ ...form, code: event.target.value.replace(/\D/g, "").slice(0, 3) })}
                placeholder="e.g. 91"
                maxLength={3}
                inputMode="numeric"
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
                  htmlFor="country-flag"
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  <ImagePlus size={17} />
                  {flagFile ? "Change image" : "Choose image"}
                </label>
                <input
                  id="country-flag"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFlagChange}
                  className="sr-only"
                />
                {flagFile && (
                  <div className="flex min-w-0 items-center gap-2">
                    {flagPreviewUrl && (
                      <img
                        src={flagPreviewUrl}
                        alt="Selected country flag preview"
                        className="h-8 w-11 rounded border border-gray-200 object-cover"
                      />
                    )}
                    <span className="max-w-36 truncate text-sm text-gray-600">{flagFile.name}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setFlagFile(null);
                        setErrors((current) => {
                          const { flag: _flagError, ...remaining } = current;
                          return remaining;
                        });
                      }}
                      className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                      aria-label="Remove flag image"
                    >
                      <X size={16} />
                    </button>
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
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Country"}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}