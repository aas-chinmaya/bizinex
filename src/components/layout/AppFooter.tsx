"use client";

import Link from "next/link";
import { Bug } from "lucide-react";
import { useState } from "react";

import ReportBugDialog from "./ReportBugDialog";
import { notify } from "@/lib/toast";

interface AppFooterProps {
  compact?: boolean;
}

export default function AppFooter({
  compact = false,
}: AppFooterProps) {
  const [reportOpen, setReportOpen] = useState(false);
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [captureError, setCaptureError] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const year = new Date().getFullYear();

  const captureScreenshot = async () => {
    setIsCapturing(true);
    setCaptureError(null);

    try {
      const { toPng } = await import("html-to-image");
      const width = window.innerWidth;
      const height = window.innerHeight;
      const transparentPixel =
        "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";
      const image = await toPng(document.documentElement, {
        width,
        height,
        canvasWidth: width,
        canvasHeight: height,
        pixelRatio: 1,
        skipFonts: true,
        imagePlaceholder: transparentPixel,
        filter: (node) =>
          !(node instanceof HTMLImageElement &&
            (!node.complete || node.naturalWidth === 0)),
        style: {
          transform: `translate(${-window.scrollX}px, ${-window.scrollY}px)`,
          transformOrigin: "top left",
        },
      });

      setScreenshot(image);
      setReportOpen(true);
    } catch (error) {
      console.error("Could not capture the bug report screenshot.", error);
      setCaptureError(
        "The screenshot could not be captured. Please try again."
      );
      setReportOpen(true);
      notify.error("Could not capture the current page.");
    } finally {
      setIsCapturing(false);
    }
  };

  const retakeScreenshot = () => {
    setReportOpen(false);
    window.setTimeout(() => {
      void captureScreenshot();
    }, 100);
  };

  return (
    <>
      <footer
        className={
          compact
            ? "shrink-0 border-t border-gray-100 bg-white px-3 py-3"
            : "box-border h-12 shrink-0 border-t border-gray-100 bg-white"
        }
      >
        <div
          className={
            compact
              ? "grid grid-cols-[1fr_auto_1fr] items-center gap-1 text-[11px]"
              : "mx-auto grid h-full grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 text-sm sm:px-6 lg:px-8 xl:px-10"
          }
        >
          <span aria-hidden="true" />
          <Link
            href="/copyright"
            className="whitespace-nowrap text-gray-500 transition hover:text-primary"
          >
            © {year} Biznex
          </Link>
          <button
            type="button"
            onClick={() => void captureScreenshot()}
            disabled={isCapturing}
            className="inline-flex items-center justify-self-end gap-1.5 whitespace-nowrap rounded-md px-2 py-1.5 font-medium text-gray-600 transition hover:bg-primary/10 hover:text-primary disabled:cursor-wait disabled:opacity-60"
          >
            <Bug size={compact ? 13 : 15} />
            <span>{isCapturing ? "Capturing..." : "Report a bug"}</span>
          </button>
        </div>
      </footer>
      {reportOpen && (
        <ReportBugDialog
          screenshot={screenshot}
          captureError={captureError}
          onClose={() => setReportOpen(false)}
          onRetake={retakeScreenshot}
        />
      )}
    </>
  );
}
