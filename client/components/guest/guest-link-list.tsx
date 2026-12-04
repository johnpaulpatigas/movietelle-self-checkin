import Link from "next/link";
import { ArrowRight } from "lucide-react";

export interface GuestLinkItem {
  id: string;
  code: string;
  name: string;
  href: string;
}

/**
 * Shared compact list of token-based demo bookings used by the check-in,
 * check-out, and property QR landing screens.
 */
export function GuestLinkList({
  items,
  emptyMessage = "No demo bookings available right now.",
  limit = 4,
}: {
  items: GuestLinkItem[];
  emptyMessage?: string;
  limit?: number;
}) {
  if (items.length === 0) {
    return <p className="py-4 text-xs text-muted">{emptyMessage}</p>;
  }

  return (
    <div className="divide-y divide-line">
      {items.slice(0, limit).map((item) => (
        <Link
          key={item.id}
          href={item.href}
          className="flex items-center justify-between gap-3 py-2.5 text-xs transition-colors hover:text-primary"
        >
          <span className="font-mono text-muted">{item.code}</span>
          <span className="font-medium text-ink">{item.name}</span>
          <ArrowRight className="size-3.5 text-muted" aria-hidden />
        </Link>
      ))}
    </div>
  );
}
