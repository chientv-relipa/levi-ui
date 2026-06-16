import { ExternalLink } from "lucide-react";
import { shortId } from "@/lib/format";
import { explorerTxUrl } from "@/lib/sui";
import { cn } from "@/lib/utils";

export function TxLink({ digest, className }: { digest: string; className?: string }) {
  return (
    <a
      href={explorerTxUrl(digest)}
      target="_blank"
      rel="noreferrer"
      className={cn("inline-flex items-center gap-1 font-mono text-xs hover:underline", className)}
    >
      {shortId(digest)}
      <ExternalLink className="size-3" />
    </a>
  );
}
