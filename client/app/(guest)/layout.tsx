import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Brand } from "@/components/layout/brand";

export default function GuestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Brand />
          <Link
            href="/booking/mv-7c4a91e38b2d"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-primary"
          >
            <ShieldCheck className="size-3.5" aria-hidden />
            Booking details
          </Link>
        </div>
      </header>
      <div className="flex-1">{children}</div>
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-5 py-6 text-[11px] leading-5 text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>
            Movietelle demo · Your information stays in this browser and is
            never sold or shared.
          </p>
          <Link href="/dashboard" className="hover:text-primary">
            Staff workspace
          </Link>
        </div>
      </footer>
    </div>
  );
}
