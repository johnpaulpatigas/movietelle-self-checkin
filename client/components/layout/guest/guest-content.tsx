import { cn } from "@/lib/cn";

export function GuestContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <main id="main-content" className={cn("flex-1", className)}>
      {children}
    </main>
  );
}
