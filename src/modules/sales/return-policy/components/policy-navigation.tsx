import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { RuleKind } from "../types";

interface Props {
  counts: Record<RuleKind, number>;
}

export function PolicyNavigation({ counts }: Props) {
  return (
    <TabsList aria-label="Return policy sections" className="h-auto max-w-full flex-wrap justify-start gap-0.5 self-start">
      <TabsTrigger type="button" value="defaults" className="min-h-7 flex-none px-2.5 text-xs data-active:text-primary sm:text-sm">General</TabsTrigger>
      <TabsTrigger type="button" value="category" className="min-h-7 flex-none px-2.5 text-xs data-active:text-primary sm:text-sm">
        Categories <span className="tabular-nums text-muted-foreground">{counts.category}</span>
      </TabsTrigger>
      <TabsTrigger type="button" value="product" className="min-h-7 flex-none px-2.5 text-xs data-active:text-primary sm:text-sm">
        Products <span className="tabular-nums text-muted-foreground">{counts.product}</span>
      </TabsTrigger>
    </TabsList>
  );
}

