"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff, Layers } from "lucide-react";
import { cn } from "@/components/ui/utils";
import type { RuleKind } from "../types";
import { catalogImageUrl } from "../utils/catalog-image-url";

export function CatalogThumbnail({ kind, image, className }: {
  kind: RuleKind;
  image?: string | null;
  className?: string;
}) {
  const url = catalogImageUrl(image);
  const [failedUrl, setFailedUrl] = useState<string>();
  const Icon = kind === "category" ? Layers : ImageOff;

  return (
    <span className={cn("relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg border border-gray-200 bg-secondary text-blue-800", className)}>
      <Icon aria-hidden="true" className="size-4" />
      {kind === "product" && url && url !== failedUrl && (
        <Image
          key={url}
          src={url}
          alt=""
          fill
          unoptimized
          sizes="56px"
          className="bg-surface object-contain"
          onError={() => setFailedUrl(url)}
        />
      )}
    </span>
  );
}
