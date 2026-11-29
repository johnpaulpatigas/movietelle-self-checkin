import Link from "next/link";
import { cn } from "@/lib/cn";

export function Brand({
  compact = false,
  href = "/",
  className,
}: {
  compact?: boolean;
  href?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2.5", className)}
      aria-label="Movietelle home"
    >
      <span className="flex size-8 items-center justify-center rounded-[9px] bg-primary text-[13px] font-semibold tracking-tight text-white">
        mt
      </span>
      {!compact ? (
        <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">
          movietelle
        </span>
      ) : null}
    </Link>
  );
}
