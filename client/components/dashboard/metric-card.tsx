import { cn } from "@/lib/cn";

export function MetricCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  icon: React.ReactNode;
  tone?: "default" | "success" | "warning";
}) {
  const iconTone = {
    default: "bg-primary/8 text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/12 text-warning",
  }[tone];

  return (
    <div className="rounded-card border border-line bg-surface p-4 shadow-subtle">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted">{label}</p>
        <span
          className={cn(
            "flex size-7 items-center justify-center rounded-lg",
            iconTone,
          )}
        >
          {icon}
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-ink">
        {value}
      </p>
      {hint ? <p className="mt-1 text-[11px] text-muted">{hint}</p> : null}
    </div>
  );
}
