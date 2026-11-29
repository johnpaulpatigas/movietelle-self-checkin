import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";

const tones = [
  "bg-primary/12 text-primary",
  "bg-info/12 text-info",
  "bg-warning/15 text-warning",
  "bg-success/12 text-success",
];

export function Avatar({
  name,
  size = "md",
  className,
}: {
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const index = name.length % tones.length;
  const sizes = {
    sm: "size-7 text-[10px]",
    md: "size-9 text-xs",
    lg: "size-11 text-sm",
  };

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold",
        sizes[size],
        tones[index],
        className,
      )}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}
