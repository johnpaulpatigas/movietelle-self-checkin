"use client";

import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  CalendarDays,
  Check,
  CircleAlert,
  CircleCheck,
  Clock3,
  Copy,
  FileText,
  KeyRound,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  Printer,
  Users,
} from "lucide-react";
import { PricingSummary } from "@/components/public/pricing-summary";
import { useMockData } from "@/components/providers/mock-data-provider";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button, buttonStyles } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatDateTime } from "@/lib/dates";
import { formatCurrency, humanize } from "@/lib/format";

function DetailLine({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line py-2.5 last:border-0">
      <p className="text-xs text-muted">{label}</p>
      <div className="max-w-[68%] text-right text-xs font-medium text-ink">
        {value}
      </div>
    </div>
  );
}

export function BookingConfirmation({ token }: { token: string }) {
  const { data, ready } = useMockData();

  if (!ready) {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-4 px-5 py-12 sm:px-8">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const reservation = data.reservations.find(
    (item) => item.confirmationToken === token,
  );

  if (!reservation) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
        <Card>
          <EmptyState
            icon={<CircleAlert className="size-4" aria-hidden />}
            title="Confirmation not found"
            description="This confirmation link may be incorrect, or the booking may not have completed. If you were charged, contact the property with your reference."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Link
                  href="/check-in"
                  className={buttonStyles({ variant: "primary", size: "sm" })}
                >
                  Find my booking
                </Link>
                <Link href="/search" className={buttonStyles({ size: "sm" })}>
                  Start a new booking
                </Link>
              </div>
            }
          />
        </Card>
      </div>
    );
  }

  const guest = data.guests.find((item) => item.id === reservation.guestId);
  const property = data.properties.find(
    (item) => item.id === reservation.propertyId,
  );
  const room = data.rooms.find((item) => item.id === reservation.roomId);
  const payment = data.payments.find(
    (item) => item.reservationId === reservation.id,
  );
  const pricing = reservation.pricingSnapshot;
  const nights = pricing?.nights ?? 0;

  const copyPortalLink = async () => {
    const link = `${window.location.origin}/check-in/${reservation.token}`;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      // Clipboard access can be blocked; the link below remains selectable.
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8">
      <div className="rounded-card border border-success/25 bg-success/8 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-success text-white">
              <Check className="size-6" aria-hidden />
            </span>
            <div>
              <p className="text-[11px] font-semibold tracking-[0.16em] text-success uppercase">
                Payment successful
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-[-0.035em] text-ink sm:text-3xl">
                Your stay is confirmed
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
                A confirmation is ready for {guest?.fullName ?? "your party"} at{" "}
                {property?.name}. Keep this page and your guest portal link
                handy for arrival.
              </p>
            </div>
          </div>
          <div className="rounded-card border border-line bg-surface px-4 py-3 text-right shadow-subtle">
            <p className="text-[10px] tracking-[0.12em] text-muted uppercase">
              Booking reference
            </p>
            <p className="mt-1 font-mono text-lg font-semibold text-ink">
              {reservation.code}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Your stay</CardTitle>
              <Badge tone="success">
                <CircleCheck className="size-3" aria-hidden /> Confirmed
              </Badge>
            </CardHeader>
            <CardBody className="grid gap-5 text-xs leading-6 text-muted sm:grid-cols-2">
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-ink">
                  <MapPin className="size-3.5 text-primary" aria-hidden />
                  {property?.name}
                </p>
                <p className="mt-1">
                  {property?.address}
                  <br />
                  {property?.city}, {property?.province}
                </p>
                <p className="mt-2 flex items-center gap-1.5">
                  <Phone className="size-3.5" aria-hidden />
                  {property?.managerName} · {property?.managerPhone}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-ink">
                  <CalendarDays className="size-3.5 text-primary" aria-hidden />
                  {formatDate(reservation.checkIn)} →{" "}
                  {formatDate(reservation.checkOut)}
                </p>
                <p className="mt-1">
                  {nights} {nights === 1 ? "night" : "nights"} · check-in from{" "}
                  {property?.checkInTime}, check-out by {property?.checkOutTime}
                </p>
                <p className="mt-2 flex items-center gap-1.5">
                  <Users className="size-3.5" aria-hidden />
                  {reservation.adults} adults
                  {reservation.children
                    ? `, ${reservation.children} children`
                    : ""}
                </p>
                <p className="mt-1 flex items-center gap-1.5">
                  <BedDouble className="size-3.5" aria-hidden />
                  Room {room?.name}
                </p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Guest details</CardTitle>
              <Badge tone="neutral">{guest?.email}</Badge>
            </CardHeader>
            <CardBody>
              <DetailLine label="Lead guest" value={guest?.fullName ?? "—"} />
              <DetailLine label="Phone" value={guest?.phone ?? "—"} />
              <DetailLine
                label="Address"
                value={
                  guest
                    ? `${guest.address}, ${guest.city}, ${guest.country}`
                    : "—"
                }
              />
              {reservation.additionalGuests.length ? (
                <DetailLine
                  label="Additional guests"
                  value={reservation.additionalGuests.join(", ")}
                />
              ) : null}
              {reservation.specialRequests ? (
                <DetailLine
                  label="Special requests"
                  value={reservation.specialRequests}
                />
              ) : null}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment</CardTitle>
              <StatusBadge status={reservation.paymentStatus} />
            </CardHeader>
            <CardBody>
              <DetailLine
                label="Method"
                value={payment ? humanize(payment.method) : "—"}
              />
              <DetailLine
                label="Reference"
                value={
                  <span className="font-mono">{payment?.reference ?? "—"}</span>
                }
              />
              <DetailLine
                label="Paid at"
                value={payment ? formatDateTime(payment.paidAt) : "—"}
              />
              <DetailLine
                label="Paid now"
                value={formatCurrency(
                  reservation.paymentSnapshot?.amountPaid ??
                    payment?.amount ??
                    0,
                )}
              />
              <DetailLine
                label="Remaining balance"
                value={
                  <span
                    className={
                      reservation.balance > 0 ? "text-warning" : "text-success"
                    }
                  >
                    {formatCurrency(reservation.balance)}
                  </span>
                }
              />
              {reservation.balance > 0 ? (
                <p className="mt-3 rounded-control bg-warning/8 px-3 py-2.5 text-[11px] leading-5 text-warning">
                  The remaining balance is payable directly to the property.
                  This prototype does not collect it.
                </p>
              ) : null}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>What happens next</CardTitle>
            </CardHeader>
            <CardBody className="grid gap-3 text-xs leading-6 text-muted sm:grid-cols-2">
              <p className="flex gap-2">
                <Mail
                  className="mt-1 size-3.5 shrink-0 text-primary"
                  aria-hidden
                />
                A confirmation would normally be emailed to {guest?.email}. In
                this prototype, use the guest portal link on this page.
              </p>
              <p className="flex gap-2">
                <KeyRound
                  className="mt-1 size-3.5 shrink-0 text-primary"
                  aria-hidden
                />
                Complete pre-arrival details and ID upload in the guest portal
                before you arrive.
              </p>
              <p className="flex gap-2">
                <Clock3
                  className="mt-1 size-3.5 shrink-0 text-primary"
                  aria-hidden
                />
                Check-in opens at {property?.checkInTime}. The property manager
                can help with late arrivals.
              </p>
              <p className="flex gap-2">
                <FileText
                  className="mt-1 size-3.5 shrink-0 text-primary"
                  aria-hidden
                />
                {data.settings.cancellationPolicy}
              </p>
            </CardBody>
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <Card>
            <CardHeader>
              <CardTitle>Price summary</CardTitle>
              <Badge tone="neutral">{nights} nights</Badge>
            </CardHeader>
            <CardBody>
              {pricing ? (
                <PricingSummary pricing={pricing} />
              ) : (
                <p className="text-xs text-muted">
                  {formatCurrency(reservation.totalAmount)} total ·{" "}
                  {formatCurrency(reservation.balance)} balance
                </p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Guest portal</CardTitle>
              <LockKeyhole className="size-3.5 text-muted" aria-hidden />
            </CardHeader>
            <CardBody className="space-y-3">
              <p className="text-xs leading-5 text-muted">
                Use this private link for arrival details and self check-in.
              </p>
              <code className="block break-all rounded-control bg-canvas px-3 py-2 font-mono text-[11px] text-ink">
                /check-in/{reservation.token}
              </code>
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={copyPortalLink}
              >
                <Copy className="size-4" aria-hidden /> Copy guest link
              </Button>
              <Link
                href={`/check-in/${reservation.token}`}
                className={buttonStyles({ size: "md", className: "w-full" })}
              >
                Open guest portal <ArrowRight className="size-4" aria-hidden />
              </Link>
            </CardBody>
          </Card>

          <div className="flex flex-col gap-2">
            <Button
              variant="secondary"
              onClick={() => window.print()}
              fullWidth
            >
              <Printer className="size-4" aria-hidden /> Print confirmation
            </Button>
            <Link
              href={`/properties/${property?.slug ?? ""}`}
              className={buttonStyles({
                variant: "ghost",
                size: "md",
                className: "w-full",
              })}
            >
              Back to {property?.name ?? "property"}
            </Link>
          </div>

          <p className="px-1 text-[10px] leading-5 text-muted">
            Frontend prototype. Payment was simulated and no money was
            collected.
          </p>
        </aside>
      </div>
    </div>
  );
}
