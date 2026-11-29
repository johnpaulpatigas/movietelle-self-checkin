import { cn } from "@/lib/cn";

export function Progress({
  value,
  className,
  label,
  tone = "primary",
}: {
  value: number;
  className?: string;
  label?: string;
  tone?: "primary" | "success" | "warning";
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const fill = {
    primary:
      "[&::-webkit-progress-value]:bg-primary [&::-moz-progress-bar]:bg-primary",
    success:
      "[&::-webkit-progress-value]:bg-success [&::-moz-progress-bar]:bg-success",
    warning:
      "[&::-webkit-progress-value]:bg-warning [&::-moz-progress-bar]:bg-warning",
  }[tone];

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <progress
        value={clamped}
        max={100}
        aria-label={label}
        className={cn(
          "h-1.5 w-full flex-1 appearance-none overflow-hidden rounded-full bg-line",
          "[&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-line",
          "[&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:rounded-full",
          fill,
        )}
      />
      {label ? (
        <span className="w-9 text-right text-[11px] font-medium text-muted">
          {Math.round(clamped)}%
        </span>
      ) : null}
    </div>
  );
}
