import { useEffect, useState } from "react";
import { productVariantService } from "@/modules/items/services/product-variant.service";
import { getErrorMessage, purchaseService } from "../../services/purchase.service";
import type { PurchaseEntry } from "../../types/purchase.types";
import { ui } from "../../utils/ui";
import PurchaseEditor from "../PurchaseEntry/PurchaseEditor";

interface Props {
  entry: PurchaseEntry;
  onClose: () => void;
}

export default function EditModal({ entry, onClose }: Props) {
  const [detailedEntry, setDetailedEntry] = useState<PurchaseEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [variantLookupError, setVariantLookupError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;

    const loadEntry = async () => {
      setLoading(true);
      setLoadError(null);
      setVariantLookupError(null);
      setDetailedEntry(null);

      try {
        const details = await purchaseService.getById(entry.id);
        const productIds = [
          ...new Set(
            details.items.flatMap((item) => {
              const productId = item.productId;
              return item.variants?.length &&
                typeof productId === "string" &&
                productId.trim()
                ? [productId]
                : [];
            }),
          ),
        ];
        const variantsByProduct = new Map<
          string,
          Awaited<ReturnType<typeof productVariantService.getByProduct>>
        >();
        const variantErrors: string[] = [];

        await Promise.all(
          productIds.map(async (productId) => {
            try {
              variantsByProduct.set(
                productId,
                await productVariantService.getByProduct(productId),
              );
            } catch (error: unknown) {
              variantErrors.push(
                `Product ${productId}: ${getErrorMessage(error)}`,
              );
            }
          }),
        );

        const items = details.items.map((item) => {
          if (!item.productId || !item.variants?.length) return item;

          const productVariants = variantsByProduct.get(item.productId) ?? [];
          return {
            ...item,
            variants: item.variants.map((purchaseVariant) => {
              const variantId = String(
                purchaseVariant.variantId ?? purchaseVariant.variant?.id ?? "",
              );
              const productVariant = productVariants.find(
                (variant) => variant.id === variantId,
              );
              if (!productVariant) return purchaseVariant;

              return {
                ...purchaseVariant,
                variant: {
                  ...purchaseVariant.variant,
                  attributes: productVariant.attributes,
                },
              };
            }),
          };
        });

        if (cancelled) return;
        setDetailedEntry({ ...details, items });
        if (variantErrors.length) {
          setVariantLookupError([...new Set(variantErrors)].join(" "));
        }
      } catch (error: unknown) {
        if (!cancelled) setLoadError(getErrorMessage(error));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadEntry();
    return () => {
      cancelled = true;
    };
  }, [entry.id]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 px-4 py-6 sm:py-10"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-[1400px] rounded-2xl bg-slate-50 p-5 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-title"
      >
        <header className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h3 id="edit-title" className="text-xl font-bold tracking-tight text-slate-900">
              Edit purchase entry
            </h3>
            {(detailedEntry?.invoiceNumber ?? entry.invoiceNumber) && (
              <p className="text-sm text-slate-500">
                Invoice {detailedEntry?.invoiceNumber ?? entry.invoiceNumber}
              </p>
            )}
          </div>
          <button type="button" className={ui.btn} onClick={onClose}>
            Close
          </button>
        </header>
        {loading ? (
          <p className={ui.empty} role="status">Loading purchase details…</p>
        ) : loadError ? (
          <div className={ui.noticeError} role="alert">
            Purchase details could not be loaded: {loadError}
          </div>
        ) : detailedEntry ? (
          <>
            {variantLookupError && (
              <div className={ui.noticeError} role="alert">
                Some variant attributes could not be loaded: {variantLookupError}
              </div>
            )}
            <PurchaseEditor
              entry={detailedEntry}
              onSaved={onClose}
              onCancel={onClose}
            />
          </>
        ) : null}
      </div>
    </div>
  );
}
