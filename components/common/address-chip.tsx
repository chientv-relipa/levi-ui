import { shortId } from "@/lib/format";
import { explorerAddressUrl, explorerObjectUrl } from "@/lib/sui";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";

export function AddressChip({
  value,
  kind = "object",
  className,
  link = true,
}: {
  value: string;
  kind?: "object" | "address";
  className?: string;
  link?: boolean;
}) {
  const href = kind === "address" ? explorerAddressUrl(value) : explorerObjectUrl(value);
  return (
    <span className={cn("inline-flex items-center gap-1.5 font-mono text-xs", className)}>
      {link ? (
        <a href={href} target="_blank" rel="noreferrer" className="hover:underline">
          {shortId(value)}
        </a>
      ) : (
        <span>{shortId(value)}</span>
      )}
      <CopyButton value={value} />
    </span>
  );
}
