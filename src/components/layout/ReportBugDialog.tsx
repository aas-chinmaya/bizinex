"use client";

import { useState, type FormEvent } from "react";
import { Camera, X } from "lucide-react";
import Image from "next/image";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ReportBugDialogProps {
  screenshot: string | null;
  captureError: string | null;
  onClose: () => void;
  onRetake: () => void;
}

export default function ReportBugDialog({
  screenshot,
  captureError,
  onClose,
  onRetake,
}: ReportBugDialogProps) {
  const [submissionMessage, setSubmissionMessage] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmissionMessage(
      "The report form is ready, but sending reports has not been configured yet."
    );
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto p-0">
        <DialogHeader className="mb-0 border-b border-gray-100 px-6 py-5">
          <DialogTitle className="text-xl">Report a bug</DialogTitle>
          <DialogDescription>
            Describe what went wrong. A screenshot of the visible Biznex page
            is attached.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-gray-800">
                Screenshot <span className="text-red-600">*</span>
              </span>
              <button
                type="button"
                onClick={onRetake}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-primary hover:bg-primary/10"
              >
                <Camera size={15} />
                Retake
              </button>
            </div>
            {screenshot ? (
              <div className="relative h-64 w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                <Image
                  src={screenshot}
                  alt="Screenshot of the current Biznex page"
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 672px"
                  className="object-contain"
                />
              </div>
            ) : (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {captureError ?? "No screenshot is attached. Please retake it."}
              </div>
            )}
            <p className="text-xs text-gray-500">
              Only the current app viewport is captured, not other windows or
              the browser controls.
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="bug-description"
              className="block text-sm font-medium text-gray-800"
            >
              Description <span className="text-red-600">*</span>
            </label>
            <textarea
              id="bug-description"
              name="description"
              required
              maxLength={3000}
              rows={4}
              placeholder="What happened, and what did you expect to happen?"
              className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="bug-suggestion"
              className="block text-sm font-medium text-gray-800"
            >
              Suggestion{" "}
              <span className="font-normal text-gray-500">(optional)</span>
            </label>
            <textarea
              id="bug-suggestion"
              name="suggestion"
              maxLength={2000}
              rows={3}
              placeholder="How could we improve this?"
              className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {submissionMessage && (
            <p role="status" className="text-sm text-amber-700">
              {submissionMessage}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              <X size={15} />
              Cancel
            </button>
            <button
              type="submit"
              disabled={!screenshot}
              className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Submit report
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
