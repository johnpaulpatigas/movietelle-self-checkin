import { cn } from "@/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-line/70", className)}
      aria-hidden
    />
  );
}

export function PageSkeleton({
  className,
  contentClassName,
}: {
  className?: string;
  contentClassName?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-5", className)} aria-hidden>
      <Skeleton className="h-16 w-full rounded-card bg-surface" />
      <Skeleton
        className={cn("h-96 w-full rounded-card bg-surface", contentClassName)}
      />
    </div>
  );
}
