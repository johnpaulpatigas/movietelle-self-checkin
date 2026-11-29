import { Suspense } from "react";
import type { Metadata } from "next";
import { ReservationsView } from "@/components/reservations/reservations-view";

export const metadata: Metadata = {
  title: "Reservations",
};

async function Content({
  searchParams,
}: {
  searchParams: Promise<{ reservation?: string | string[] }>;
}) {
  const params = await searchParams;
  const reservation = Array.isArray(params.reservation)
    ? params.reservation[0]
    : params.reservation;
  return <ReservationsView initialReservationId={reservation} />;
}

export default function ReservationsPage({
  searchParams,
}: {
  searchParams: Promise<{ reservation?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-5">
          <div className="h-16 animate-pulse rounded-card bg-surface" />
          <div className="h-96 animate-pulse rounded-card bg-surface" />
        </div>
      }
    >
      <Content searchParams={searchParams} />
    </Suspense>
  );
}
