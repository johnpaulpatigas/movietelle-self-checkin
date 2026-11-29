"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowRight,
  CalendarCheck,
  Clock3,
  DoorOpen,
  LogOut,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { ArrivalDeparturePanel } from "@/components/dashboard/arrival-departure-panel";
import { MetricCard } from "@/components/dashboard/metric-card";
import { OccupancyChart } from "@/components/dashboard/occupancy-chart";
import { StaffOperations } from "@/components/dashboard/staff-operations";
import { OperationsQueue } from "@/components/check-in/operations-queue";
import { PageHeader } from "@/components/layout/page-header";
import { useMockData } from "@/components/providers/mock-data-provider";
import { usePropertyFilter } from "@/components/providers/property-provider";
import { useToday } from "@/hooks/use-today";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatPercent } from "@/lib/format";
import { formatDate } from "@/lib/dates";
import { isOccupiedOn } from "@/services/selectors";

const linkButton =
  "inline-flex h-9 items-center justify-center gap-2 rounded-control bg-primary px-3.5 text-xs font-medium text-white transition-colors hover:bg-primary-hover";

export function DashboardView() {
  const { data } = useMockData();
  const { selectedPropertyId } = usePropertyFilter();
  const todayValue = useToday();
  const today = todayValue || "2000-01-01";
  const dateReady = todayValue.length > 0;

  const scoped = useMemo(() => {
    const reservations = data.reservations.filter(
      (reservation) =>
        selectedPropertyId === "all" ||
        reservation.propertyId === selectedPropertyId,
    );
    const ids = new Set(reservations.map((reservation) => reservation.id));
    return {
      reservations,
      rooms: data.rooms.filter(
        (room) =>
          selectedPropertyId === "all" ||
          room.propertyId === selectedPropertyId,
      ),
      payments: data.payments.filter((payment) =>
        ids.has(payment.reservationId),
      ),
      activities: data.activities,
    };
  }, [data, selectedPropertyId]);

  const arrivals = scoped.reservations.filter((item) => item.checkIn === today);
  const departures = scoped.reservations.filter(
    (item) => item.checkOut === today,
  );
  const occupied = scoped.reservations.filter((item) =>
    isOccupiedOn(item, today),
  ).length;
  const occupancy = scoped.rooms.length
    ? Math.round((occupied / scoped.rooms.length) * 100)
    : 0;
  const month = today.slice(0, 7);
  const revenue = scoped.payments
    .filter(
      (payment) =>
        payment.status === "paid" && payment.paidAt.startsWith(month),
    )
    .reduce((total, payment) => total + payment.amount, 0);
  const preRegistered = scoped.reservations.filter((item) =>
    ["submitted", "under_review", "approved"].includes(item.registrationStatus),
  ).length;
  const pending = scoped.reservations.filter((item) =>
    ["not_started", "in_progress"].includes(item.registrationStatus),
  ).length;
  const needsReview = scoped.reservations.filter(
    (item) => item.registrationStatus === "under_review",
  ).length;

  if (!dateReady) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-16 animate-pulse rounded-card bg-surface" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-card bg-surface"
            />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-card bg-surface" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Overview"
        title="Operations overview"
        description={`A live view of arrivals, registrations, and room readiness for ${formatDate(today)}.`}
        actions={
          <Link href="/admin/check-in" className={linkButton}>
            Open check-in queue <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Today's arrivals"
          value={String(arrivals.length)}
          hint="Expected check-ins"
          icon={<DoorOpen className="size-3.5" aria-hidden />}
        />
        <MetricCard
          label="Today's departures"
          value={String(departures.length)}
          hint="Expected check-outs"
          icon={<LogOut className="size-3.5" aria-hidden />}
          tone="warning"
        />
        <MetricCard
          label="Total occupancy"
          value={formatPercent(occupancy)}
          hint={`${occupied} of ${scoped.rooms.length} rooms occupied`}
          icon={<TrendingUp className="size-3.5" aria-hidden />}
          tone="success"
        />
        <MetricCard
          label="Revenue this month"
          value={formatCurrency(revenue)}
          hint="Collected payments"
          icon={<CalendarCheck className="size-3.5" aria-hidden />}
        />
      </div>

      <Card className="grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {[
          {
            label: "Pre-registered guests",
            value: preRegistered,
            icon: <UserCheck className="size-4 text-primary" aria-hidden />,
          },
          {
            label: "Pending registrations",
            value: pending,
            icon: <Clock3 className="size-4 text-warning" aria-hidden />,
          },
          {
            label: "Requiring review",
            value: needsReview,
            icon: <CalendarCheck className="size-4 text-danger" aria-hidden />,
          },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-3 p-4">
            <span className="flex size-9 items-center justify-center rounded-lg bg-canvas">
              {item.icon}
            </span>
            <div>
              <p className="text-xl font-semibold text-ink">{item.value}</p>
              <p className="text-[11px] text-muted">{item.label}</p>
            </div>
          </div>
        ))}
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardBody>
            <OccupancyChart />
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Arrivals & departures</CardTitle>
          </CardHeader>
          <CardBody>
            <ArrivalDeparturePanel />
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Check-in operations queue</CardTitle>
            <p className="mt-1 text-xs text-muted">
              Registration progress and arrival status are tracked separately.
            </p>
          </div>
          <Link
            href="/admin/check-in"
            className="text-xs font-medium text-primary hover:underline"
          >
            View all
          </Link>
        </CardHeader>
        <OperationsQueue compact />
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          <CardBody>
            <ActivityFeed activities={data.activities} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Room & staff readiness</CardTitle>
          </CardHeader>
          <CardBody>
            <StaffOperations />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
