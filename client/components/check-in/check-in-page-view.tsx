"use client";

import Link from "next/link";
import {
  ArrowRight,
  CircleCheck,
  ClipboardCheck,
  DoorOpen,
  Info,
  ShieldCheck,
} from "lucide-react";
import { OperationsQueue } from "@/components/check-in/operations-queue";
import { PageHeader } from "@/components/layout/page-header";
import { useMockData } from "@/components/providers/mock-data-provider";
import { usePropertyFilter } from "@/components/providers/property-provider";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";

const linkButton =
  "inline-flex h-9 items-center justify-center gap-2 rounded-control border border-line bg-surface px-3.5 text-xs font-medium text-ink transition-colors hover:bg-canvas";

export function CheckInPageView() {
  const { data, ready } = useMockData();
  const { selectedPropertyId } = usePropertyFilter();

  const scoped = data.reservations.filter(
    (reservation) =>
      selectedPropertyId === "all" ||
      reservation.propertyId === selectedPropertyId,
  );
  const counts = {
    attention: scoped.filter((item) =>
      ["in_progress", "submitted", "under_review"].includes(
        item.operationalStatus,
      ),
    ).length,
    ready: scoped.filter(
      (item) => item.operationalStatus === "ready_for_arrival",
    ).length,
    inHouse: scoped.filter((item) => item.operationalStatus === "checked_in")
      .length,
    registered: scoped.filter((item) =>
      ["submitted", "under_review", "approved"].includes(
        item.registrationStatus,
      ),
    ).length,
  };

  if (!ready) {
    return (
      <div className="flex flex-col gap-5">
        <div className="h-16 animate-pulse rounded-card bg-surface" />
        <div className="h-96 animate-pulse rounded-card bg-surface" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Operations"
        title="Check-in desk"
        description="Review registrations, release manual access, and confirm arrivals. Registration and arrival are always separate steps."
        actions={
          <>
            <Link href="/check-in" className={linkButton}>
              Guest portal <ArrowRight className="size-3.5" aria-hidden />
            </Link>
            <Link
              href="/reservations"
              className="inline-flex h-9 items-center gap-2 rounded-control bg-primary px-3.5 text-xs font-medium text-white transition-colors hover:bg-primary-hover"
            >
              All reservations <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </>
        }
      />

      <Card className="grid divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-4">
        {[
          {
            label: "Needs attention",
            value: counts.attention,
            icon: (
              <ClipboardCheck className="size-4 text-warning" aria-hidden />
            ),
          },
          {
            label: "Ready for arrival",
            value: counts.ready,
            icon: <CircleCheck className="size-4 text-success" aria-hidden />,
          },
          {
            label: "In house",
            value: counts.inHouse,
            icon: <DoorOpen className="size-4 text-primary" aria-hidden />,
          },
          {
            label: "Forms received",
            value: counts.registered,
            icon: <ShieldCheck className="size-4 text-info" aria-hidden />,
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

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Arrival queue</CardTitle>
            <p className="mt-1 text-xs text-muted">
              Use the status tabs or the status selector to focus the list.
            </p>
          </div>
          <Link
            href="/calendar"
            className="text-xs font-medium text-primary hover:underline"
          >
            Calendar view
          </Link>
        </CardHeader>
        <OperationsQueue />
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Staff action guide</CardTitle>
        </CardHeader>
        <CardBody className="grid gap-3 text-xs leading-5 text-muted sm:grid-cols-2">
          <div className="flex items-start gap-2.5">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/8 text-[10px] font-semibold text-primary">
              1
            </span>
            <p>
              <strong className="font-semibold text-ink">
                Review & approve.
              </strong>{" "}
              Checking the ID moves the booking to ready for arrival and
              releases manual access instructions.
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/8 text-[10px] font-semibold text-primary">
              2
            </span>
            <p>
              <strong className="font-semibold text-ink">
                Confirm arrival.
              </strong>{" "}
              This is the actual check-in event. Submitting the guest form alone
              never checks in a guest.
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-warning/15 text-[10px] font-semibold text-warning">
              3
            </span>
            <p>
              <strong className="font-semibold text-ink">
                Manual access only.
              </strong>{" "}
              There is no smart lock integration. Static property QR codes start
              a booking lookup and never unlock a unit.
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-warning/15 text-[10px] font-semibold text-warning">
              4
            </span>
            <p>
              <strong className="font-semibold text-ink">
                Server authority.
              </strong>{" "}
              This prototype models UI checks only; a production backend must
              authorize every access release.
            </p>
          </div>
          <p className="flex items-start gap-2 sm:col-span-2">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            Arrival and departure records are written when staff confirm them,
            or when a guest completes the matching portal flow.
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
