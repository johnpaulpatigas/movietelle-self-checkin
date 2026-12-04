"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BedDouble,
  CalendarDays,
  Check,
  MapPin,
  Phone,
  Users,
} from "lucide-react";
import { BookingSearchForm } from "@/components/public/booking-search-form";
import { RoomTypeCard } from "@/components/public/room-type-card";
import { useMockData } from "@/components/providers/mock-data-provider";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageSkeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/format";
import type { Property } from "@/types/domain";

function Gallery({ property }: { property: Property }) {
  const labels = [...property.photos, property.name].slice(0, 4);
  return (
    <div className="grid gap-2 sm:grid-cols-3 sm:grid-rows-2">
      {labels.map((label, index) => (
        <div
          key={`${label}-${index}`}
          className={`relative overflow-hidden rounded-card border border-line ${
            index === 0 ? "sm:col-span-2 sm:row-span-2" : ""
          } ${index === 0 ? "h-72 sm:h-full" : "h-32 sm:h-full"}`}
          style={{
            backgroundImage: `linear-gradient(${140 + index * 12}deg, ${property.accent} 0%, #26392d 66%, #18251d 100%)`,
          }}
        >
          <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_20%_20%,white_0,transparent_38%),radial-gradient(circle_at_80%_76%,white_0,transparent_40%)]" />
          <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
            <span className="text-[11px] font-medium text-white/75">
              {label}
            </span>
            <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[9px] tracking-[0.1em] text-white/60 uppercase">
              Photo pending
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function PublicPropertyDetail({ slug }: { slug: string }) {
  const { data, ready } = useMockData();

  if (!ready) {
    return <PageSkeleton contentClassName="h-[640px]" />;
  }

  const property = data.properties.find(
    (item) => item.slug === slug || item.id === slug,
  );

  if (!property) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
        <Card>
          <EmptyState
            icon={<MapPin className="size-4" aria-hidden />}
            title="Property not found"
            description="This property may have been removed, or the link may be incorrect."
            action={
              <Link
                href="/properties"
                className={buttonStyles({ variant: "primary", size: "sm" })}
              >
                Browse all properties
              </Link>
            }
          />
        </Card>
      </div>
    );
  }

  const roomTypes = data.roomTypes.filter(
    (type) => type.propertyId === property.id,
  );
  const startingRate = roomTypes.length
    ? Math.min(...roomTypes.map((type) => type.baseRate))
    : 0;

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8">
      <Link
        href="/properties"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        All properties
      </Link>

      <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-primary uppercase">
            <MapPin className="size-3.5" aria-hidden />
            {property.city}, {property.province}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-ink sm:text-4xl">
            {property.name}
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted">
            {property.description}
          </p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {property.amenities.map((amenity) => (
              <Badge key={amenity} tone="neutral">
                {amenity}
              </Badge>
            ))}
          </div>
        </div>
        <div className="shrink-0 rounded-card border border-line bg-surface px-5 py-4 shadow-subtle">
          <p className="text-[10px] tracking-[0.12em] text-muted uppercase">
            Rooms from
          </p>
          <p className="mt-1 text-2xl font-semibold text-ink">
            {formatCurrency(startingRate)}
            <span className="text-xs font-normal text-muted"> / night</span>
          </p>
          <p className="mt-1 text-[11px] text-muted">
            Check-in {property.checkInTime} · Check-out {property.checkOutTime}
          </p>
        </div>
      </div>

      <div className="mt-6">
        <Gallery property={property} />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="space-y-6">
          <section>
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-ink">
              Choose your room
            </h2>
            <p className="mt-1 text-sm text-muted">
              {roomTypes.length} room{" "}
              {roomTypes.length === 1 ? "type" : "types"} at this property. Each
              rate is per night for up to the stated occupancy.
            </p>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              {roomTypes.map((roomType) => (
                <RoomTypeCard
                  key={roomType.id}
                  roomType={roomType}
                  property={property}
                  nightlyRate={roomType.baseRate}
                  action={
                    <Link
                      href={`/search?property=${property.slug}`}
                      className={buttonStyles({ size: "sm" })}
                    >
                      Check dates
                    </Link>
                  }
                />
              ))}
            </div>
          </section>

          <Card>
            <CardHeader>
              <CardTitle>Good to know</CardTitle>
            </CardHeader>
            <CardBody className="grid gap-4 text-xs leading-6 text-muted sm:grid-cols-2">
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-ink">
                  <CalendarDays className="size-3.5 text-primary" aria-hidden />
                  Arrival & departure
                </p>
                <p className="mt-1">
                  Check-in from {property.checkInTime}, check-out by{" "}
                  {property.checkOutTime}. Times are shown in Philippine time.
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-ink">
                  <Users className="size-3.5 text-primary" aria-hidden />
                  Occupancy
                </p>
                <p className="mt-1">
                  Each room type lists its maximum occupancy. Children count
                  toward the room capacity.
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-ink">
                  <BedDouble className="size-3.5 text-primary" aria-hidden />
                  Room features
                </p>
                <p className="mt-1">
                  {property.amenities.slice(0, 4).join(" · ")}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-ink">
                  <Phone className="size-3.5 text-primary" aria-hidden />
                  Property manager
                </p>
                <p className="mt-1">
                  {property.managerName} · {property.managerPhone}
                </p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>House rules</CardTitle>
            </CardHeader>
            <CardBody>
              <ul className="grid gap-2 text-xs leading-6 text-muted sm:grid-cols-2">
                {property.houseRules.map((rule) => (
                  <li key={rule} className="flex gap-2">
                    <Check
                      className="mt-1 size-3.5 shrink-0 text-success"
                      aria-hidden
                    />
                    {rule}
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>
        </div>

        <aside className="lg:sticky lg:top-24">
          <BookingSearchForm
            initial={{ property: property.slug }}
            variant="card"
            submitLabel="See available rooms"
          />
          <p className="mt-3 px-1 text-[11px] leading-5 text-muted">
            Availability is calculated from confirmed reservations, active
            booking holds, and rooms blocked for maintenance.
          </p>
        </aside>
      </div>
    </div>
  );
}
