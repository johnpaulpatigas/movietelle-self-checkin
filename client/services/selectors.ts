import { addDays, nightsBetween } from "@/lib/dates";
import type {
  AppData,
  Guest,
  Property,
  Registration,
  Reservation,
  Room,
} from "@/types/domain";

export interface EnrichedReservation {
  reservation: Reservation;
  guest: Guest;
  property: Property;
  room: Room;
  registration: Registration | undefined;
}

export function enrichReservation(
  data: AppData,
  reservation: Reservation,
): EnrichedReservation | null {
  const guest = data.guests.find((item) => item.id === reservation.guestId);
  const property = data.properties.find(
    (item) => item.id === reservation.propertyId,
  );
  const room = data.rooms.find((item) => item.id === reservation.roomId);
  if (!guest || !property || !room) {
    return null;
  }
  return {
    reservation,
    guest,
    property,
    room,
    registration: data.registrations.find(
      (item) => item.reservationId === reservation.id,
    ),
  };
}

export function filterReservations(
  data: AppData,
  options: {
    query?: string;
    status?: string;
    propertyId?: string;
    arrivalDate?: string;
  } = {},
): Reservation[] {
  const term = options.query?.trim().toLowerCase() ?? "";
  return data.reservations.filter((reservation) => {
    const guest = data.guests.find((item) => item.id === reservation.guestId);
    const property = data.properties.find(
      (item) => item.id === reservation.propertyId,
    );
    const room = data.rooms.find((item) => item.id === reservation.roomId);
    if (options.status && options.status !== "all") {
      if (options.status === "needs_attention") {
        if (
          !["in_progress", "submitted", "under_review"].includes(
            reservation.operationalStatus,
          )
        ) {
          return false;
        }
      } else if (options.status === "active") {
        if (
          !["ready_for_arrival", "checked_in"].includes(
            reservation.operationalStatus,
          )
        ) {
          return false;
        }
      } else if (reservation.operationalStatus !== options.status) {
        return false;
      }
    }
    if (
      options.propertyId &&
      options.propertyId !== "all" &&
      reservation.propertyId !== options.propertyId
    ) {
      return false;
    }
    if (options.arrivalDate && reservation.checkIn !== options.arrivalDate) {
      return false;
    }
    if (!term) {
      return true;
    }
    return [
      reservation.code,
      reservation.token,
      guest?.fullName ?? "",
      guest?.email ?? "",
      property?.name ?? "",
      room?.name ?? "",
    ].some((value) => value.toLowerCase().includes(term));
  });
}

export function registrationProgress(
  registration: Registration | undefined,
  status: Reservation["registrationStatus"],
): number {
  if (
    status === "approved" ||
    status === "submitted" ||
    status === "under_review"
  ) {
    return 100;
  }
  if (!registration || status === "not_started") {
    return 0;
  }
  const steps = [
    Boolean(
      registration.primaryGuest.fullName && registration.primaryGuest.email,
    ),
    registration.occupants.length > 0,
    Boolean(
      registration.identification.type &&
        registration.identification.documentName,
    ),
    Object.values(registration.agreements).every(Boolean),
  ];
  return Math.round((steps.filter(Boolean).length / steps.length) * 100);
}

export function accessEligibility(
  data: AppData,
  reservation: Reservation,
  today: string,
): { allowed: boolean; reasons: string[] } {
  const property = data.properties.find(
    (item) => item.id === reservation.propertyId,
  );
  if (!property) {
    return { allowed: false, reasons: ["Property details are unavailable."] };
  }
  const conditions = property.releaseConditions;
  const reasons: string[] = [];
  if (
    conditions.requireRegistrationSubmitted &&
    !["submitted", "under_review", "approved"].includes(
      reservation.registrationStatus,
    )
  ) {
    reasons.push("Guest registration must be submitted.");
  }
  if (
    conditions.requireIdentityReviewed &&
    reservation.registrationStatus !== "approved"
  ) {
    reasons.push("Identification must be reviewed by staff.");
  }
  if (
    conditions.requirePaymentCleared &&
    !["paid", "refunded"].includes(reservation.paymentStatus)
  ) {
    reasons.push("Payment must be cleared.");
  }
  if (conditions.hoursBeforeArrival > 0) {
    const hoursUntilArrival = nightsBetween(today, reservation.checkIn) * 24;
    if (hoursUntilArrival > conditions.hoursBeforeArrival) {
      reasons.push(
        `Access releases ${conditions.hoursBeforeArrival} hours before arrival.`,
      );
    }
  }
  return { allowed: reasons.length === 0, reasons };
}

export function isOccupiedOn(reservation: Reservation, date: string): boolean {
  return reservation.checkIn <= date && date < reservation.checkOut;
}

export interface SeriesPoint {
  date: string;
  label: string;
  occupancy: number;
  revenue: number;
}

export function buildOperationsSeries(
  data: AppData,
  today: string,
  days = 14,
): SeriesPoint[] {
  const rooms = data.rooms.length || 1;
  return Array.from({ length: days }, (_, index) => {
    const date = addDays(today, index - (days - 1));
    const occupied = data.reservations.filter(
      (reservation) =>
        isOccupiedOn(reservation, date) &&
        !["cancelled", "expired"].includes(reservation.operationalStatus),
    ).length;
    const revenue = data.payments
      .filter(
        (payment) =>
          payment.status === "paid" && payment.paidAt.slice(0, 10) === date,
      )
      .reduce((total, payment) => total + payment.amount, 0);
    return {
      date,
      label: date.slice(5).replace("-", "/"),
      occupancy: Math.round((occupied / rooms) * 100),
      revenue,
    };
  });
}

export function findConflicts(data: AppData): Array<{
  roomId: string;
  first: Reservation;
  second: Reservation;
}> {
  const conflicts: Array<{
    roomId: string;
    first: Reservation;
    second: Reservation;
  }> = [];
  const active = data.reservations.filter(
    (reservation) =>
      !["cancelled", "expired"].includes(reservation.operationalStatus),
  );
  for (let i = 0; i < active.length; i += 1) {
    for (let j = i + 1; j < active.length; j += 1) {
      const first = active[i];
      const second = active[j];
      if (
        first.roomId === second.roomId &&
        first.checkIn < second.checkOut &&
        second.checkIn < first.checkOut
      ) {
        conflicts.push({ roomId: first.roomId, first, second });
      }
    }
  }
  return conflicts;
}

export function stayNights(reservation: Reservation): number {
  return nightsBetween(reservation.checkIn, reservation.checkOut);
}
