import Link from "next/link";
import { Brand } from "@/components/layout/brand";
import { buttonStyles } from "@/components/ui/button";

const links = [
  { href: "/properties", label: "Properties" },
  { href: "/search", label: "Find a room" },
  { href: "/#why-book-direct", label: "Why book direct" },
  { href: "/check-in", label: "Guest portal" },
];

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-6 px-5 sm:px-8">
        <Brand />
        <nav
          aria-label="Public site"
          className="hidden items-center gap-6 text-[13px] font-medium text-muted md:flex"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/check-in"
            className="hidden text-[13px] font-medium text-muted transition-colors hover:text-primary sm:inline-flex"
          >
            Manage booking
          </Link>
          <Link
            href="/search"
            className={buttonStyles({ variant: "primary", size: "sm" })}
          >
            Book a stay
          </Link>
        </div>
      </div>
      <nav
        aria-label="Public site, compact"
        className="flex items-center gap-5 overflow-x-auto border-t border-line/70 px-5 py-2 text-xs font-medium text-muted sm:px-8 md:hidden"
      >
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="shrink-0 whitespace-nowrap transition-colors hover:text-primary"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
