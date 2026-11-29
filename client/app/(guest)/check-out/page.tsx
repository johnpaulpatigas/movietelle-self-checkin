import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, LogOut, ShieldCheck } from "lucide-react";
import { BookingLookupForm } from "@/components/guest/booking-lookup-form";
import { GuestHero } from "@/components/guest/guest-hero";
import { Card } from "@/components/ui/card";
import { demoTokens } from "@/services/mock/seed";

export const metadata: Metadata = {
  title: "Guest check-out",
};

const linkButton =
  "inline-flex h-9 items-center justify-center gap-2 rounded-control border border-line bg-surface px-3.5 text-xs font-medium text-ink transition-colors hover:bg-canvas";

export default function CheckOutStartPage() {
  const departures = demoTokens.filter(
    (item) => item.operationalStatus === "checked_in",
  );

  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8 sm:py-16">
      <GuestHero
        eyebrow="Self check-out"
        title="Check out in a couple of minutes."
        description="Find your booking, confirm your departure, and let the team know everything is in order."
      />

      <div className="mx-auto grid max-w-3xl gap-5 md:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-6 sm:p-7">
          <div className="flex items-center gap-2 text-primary">
            <LogOut className="size-4" aria-hidden />
            <h2 className="text-sm font-semibold">Find your booking</h2>
          </div>
          <p className="mt-2 text-xs leading-5 text-muted">
            Use the same booking reference and email you used for check-in.
          </p>
          <div className="mt-6">
            <BookingLookupForm redirectBase="/check-out" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2 text-primary">
            <ShieldCheck className="size-4" aria-hidden />
            <h2 className="text-sm font-semibold">Demo departures</h2>
          </div>
          <p className="mt-2 text-xs leading-5 text-muted">
            These prototype links simulate a guest who has already checked in.
          </p>
          <div className="mt-4 divide-y divide-line">
            {departures.slice(0, 4).map((item) => (
              <Link
                key={item.token}
                href={`/check-out/${item.token}`}
                className="flex items-center justify-between gap-3 py-2.5 text-xs transition-colors hover:text-primary"
              >
                <span className="font-mono text-muted">{item.code}</span>
                <span className="font-medium text-ink">{item.guestName}</span>
                <ArrowRight className="size-3.5 text-muted" aria-hidden />
              </Link>
            ))}
            {departures.length === 0 ? (
              <p className="py-4 text-xs text-muted">
                No demo departures available right now.
              </p>
            ) : null}
          </div>
          <Link href="/check-in" className={`${linkButton} mt-5`}>
            Back to check-in
          </Link>
        </Card>
      </div>
    </main>
  );
}
