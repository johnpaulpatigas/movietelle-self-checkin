import Link from "next/link";
import {
  ArrowRight,
  ClipboardCheck,
  DoorOpen,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { Badge } from "@/components/ui/badge";
import { demoTokens } from "@/services/mock/seed";

const linkButton =
  "inline-flex h-9 items-center justify-center gap-2 rounded-control border border-line bg-surface px-3.5 text-sm font-medium text-ink transition-colors hover:bg-canvas";

const linkButtonPrimary =
  "inline-flex h-11 items-center justify-center gap-2 rounded-control bg-primary px-5 text-sm font-medium text-white shadow-subtle transition-colors hover:bg-primary-hover";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-canvas">
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Brand />
        <Link href="/dashboard" className={linkButton}>
          Staff workspace
        </Link>
      </header>

      <section className="mx-auto grid max-w-6xl gap-10 px-5 pt-12 pb-20 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:pt-20">
        <div>
          <Badge tone="primary" className="mb-5">
            <ShieldCheck className="size-3" aria-hidden />
            Prototype environment
          </Badge>
          <h1 className="text-balance max-w-2xl text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
            A calmer arrival, from registration to check-out.
          </h1>
          <p className="mt-5 max-w-xl text-[15px] leading-7 text-muted">
            Movietelle keeps guest registration, arrival confirmation, room
            access, and departure in one place — without confusing a completed
            form for an actual check-in.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/check-in" className={linkButtonPrimary}>
              Start guest check-in <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link href="/dashboard" className={linkButton}>
              View operations overview
            </Link>
          </div>

          <div className="mt-12 grid gap-3 sm:grid-cols-3">
            {[
              {
                icon: ClipboardCheck,
                title: "Register before arrival",
                text: "Five guided steps with save and resume.",
              },
              {
                icon: DoorOpen,
                title: "Confirm arrival separately",
                text: "Staff activation is a distinct event.",
              },
              {
                icon: QrCode,
                title: "Verify every QR scan",
                text: "A static code never unlocks a booking.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-card border border-line bg-surface p-4 shadow-subtle"
                >
                  <Icon className="size-4 text-primary" aria-hidden />
                  <p className="mt-3 text-[13px] font-medium text-ink">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted">
                    {item.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="rounded-card border border-line bg-surface p-6 shadow-subtle">
          <div className="flex items-center gap-2 text-primary">
            <ClipboardCheck className="size-4" aria-hidden />
            <h2 className="text-sm font-semibold">Try the guest portal</h2>
          </div>
          <p className="mt-2 text-xs leading-5 text-muted">
            These links use simulated booking tokens for the prototype. A real
            deployment issues unique, revocable tokens from the backend.
          </p>
          <div className="mt-5 divide-y divide-line">
            {demoTokens.map((item) => (
              <Link
                key={item.token}
                href={`/check-in/${item.token}`}
                className="flex items-center justify-between gap-3 py-3 transition-colors hover:text-primary"
              >
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium text-ink">
                    {item.guestName}
                  </span>
                  <span className="block font-mono text-[11px] text-muted">
                    {item.code}
                  </span>
                </span>
                <ArrowRight
                  className="size-3.5 shrink-0 text-muted"
                  aria-hidden
                />
              </Link>
            ))}
          </div>
          <div className="mt-5 space-y-2 border-t border-line pt-5 text-xs text-muted">
            <p>
              <Link className="underline underline-offset-2" href="/check-in">
                Look up a booking by reference
              </Link>
            </p>
            <p>
              <Link
                className="underline underline-offset-2"
                href="/qr/prop-bgc"
              >
                Preview a property QR landing page
              </Link>
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}
