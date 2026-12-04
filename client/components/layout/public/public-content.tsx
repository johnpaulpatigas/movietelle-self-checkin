import { cn } from "@/lib/cn";

export function PublicContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <main id="main-content" tabIndex={-1} className={cn("flex-1", className)}>
      {children}
    </main>
  );
}
