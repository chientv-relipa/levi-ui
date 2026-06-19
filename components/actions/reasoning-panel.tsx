"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useReasoning } from "@/lib/hooks/queries";

/** Shows reasoning text. If the record already carries it inline, use that; otherwise
 *  fetch the full text by its blake3 hash (on-chain stores only the hash). */
export function ReasoningPanel({
  inline,
  hash,
}: {
  inline?: string | null;
  hash?: string | null;
}) {
  // The relayer may return a stub ("reasoning stored by hash …") when a verdict was landed by
  // another path; treat it as "no inline" and fetch the real text by its blake3 hash.
  const hasInline = !!inline && !inline.startsWith("(reasoning stored by hash");
  const q = useReasoning(hasInline ? undefined : hash);
  const text = hasInline ? inline : q.data?.reasoning;

  if (!hasInline && q.isLoading) return <Skeleton className="h-20" />;
  if (!text) return <p className="text-sm text-muted-foreground">No reasoning recorded.</p>;

  return <p className="whitespace-pre-wrap text-sm leading-relaxed">{text}</p>;
}
