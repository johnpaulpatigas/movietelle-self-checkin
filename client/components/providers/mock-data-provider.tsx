"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import type {
  Activity,
  AppData,
  Guest,
  Payment,
  Property,
  Registration,
  Room,
  StaffTask,
  CheckInRecord,
  CheckOutRecord,
} from "@/types/domain";
import { useToday } from "@/hooks/use-today";
import { mockApi } from "@/services/mock/api";
import { createSeedData } from "@/services/mock/seed";
import { setMockApiData } from "@/services/mock/runtime-state";
import { applyAction, type DataAction } from "@/services/mock/store";
import { accessEligibility } from "@/services/selectors";

const STORAGE_KEY = "movietelle:prototype-data:v1";

interface MockDataContextValue {
  data: AppData;
  ready: boolean;
  dispatch: React.Dispatch<DataAction>;
  submitGuestRegistration: (registration: Registration) => Promise<void>;
  markUnderReview: (reservationId: string) => void;
  approveRegistration: (reservationId: string) => void;
  confirmArrival: (reservationId: string) => void;
  completeCheckout: (reservationId: string) => void;
  cancelReservation: (reservationId: string) => void;
  updateGuest: (guest: Guest) => void;
  upsertProperty: (property: Property) => void;
  upsertRoom: (room: Room) => void;
  updatePayment: (id: string, patch: Partial<Payment>) => void;
  updateTask: (id: string, patch: Partial<StaffTask>) => void;
  updateSettings: (patch: Partial<AppData["settings"]>) => void;
  addActivity: (activity: Activity) => void;
  resetDemoData: () => void;
}

const MockDataContext = createContext<MockDataContextValue | null>(null);

function now(): string {
  return new Date().toISOString();
}

/**
 * Stored prototype data can predate newer domain fields. Merge it over a fresh
 * seed so public booking pages never receive undefined collections.
 */
function normalizeStoredData(parsed: AppData): AppData {
  const seed = createSeedData();
  return {
    ...seed,
    ...parsed,
    properties: parsed.properties.map((property) => {
      const seeded = seed.properties.find((item) => item.id === property.id);
      return {
        ...seeded,
        ...property,
        slug: property.slug ?? seeded?.slug ?? property.id,
      };
    }),
    roomTypes:
      Array.isArray(parsed.roomTypes) && parsed.roomTypes.length
        ? parsed.roomTypes
        : seed.roomTypes,
    rooms: parsed.rooms.map((room) => ({
      ...room,
      roomTypeId:
        room.roomTypeId ??
        seed.rooms.find((item) => item.id === room.id)?.roomTypeId ??
        seed.roomTypes.find(
          (type) =>
            type.propertyId === room.propertyId && type.name === room.type,
        )?.id ??
        "",
    })),
    settings: { ...seed.settings, ...parsed.settings },
  };
}

function activity(
  type: Activity["type"],
  title: string,
  description: string,
  reservationId?: string,
): Activity {
  return {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    description,
    type,
    at: now(),
    reservationId,
  };
}

export function MockDataProvider({ children }: { children: React.ReactNode }) {
  const [data, dispatch] = useReducer(applyAction, undefined, createSeedData);
  const [ready, setReady] = useState(false);
  const today = useToday();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as AppData;
          if (Array.isArray(parsed.reservations) && parsed.settings) {
            dispatch({ type: "hydrate", data: normalizeStoredData(parsed) });
          }
        }
      } catch {
        // Corrupted prototype data is ignored; the seed remains usable.
      }
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready) {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage can be unavailable in private browsing; state still works.
    }
  }, [data, ready]);

  useEffect(() => {
    setMockApiData(data);
  }, [data]);

  const submitGuestRegistration = useCallback(
    async (registration: Registration) => {
      const confirmed = await mockApi.submitRegistration({
        token: registration.token,
        registration,
      });
      dispatch({
        type: "registration/submit",
        registration: confirmed,
        activity: activity(
          "registration",
          "Registration submitted",
          `${confirmed.primaryGuest.fullName} completed the guest form.`,
          confirmed.reservationId,
        ),
      });
    },
    [],
  );

  const markUnderReview = useCallback((reservationId: string) => {
    dispatch({
      type: "reservation/update",
      id: reservationId,
      patch: {
        registrationStatus: "under_review",
        operationalStatus: "under_review",
      },
      activity: activity(
        "registration",
        "Registration under review",
        "A staff member opened a registration for review.",
        reservationId,
      ),
    });
    dispatch({
      type: "registration/review",
      id: `reg-${reservationId}`,
      status: "under_review",
      reviewNote: "Pending staff verification.",
    });
  }, []);

  const approveRegistration = useCallback(
    (reservationId: string) => {
      const reservation = data.reservations.find(
        (item) => item.id === reservationId,
      );
      if (!reservation || reservation.registrationStatus !== "under_review") {
        return;
      }
      // Approval clears the identity-review condition; other conditions still
      // have to pass before access can be released.
      const eligibility = accessEligibility(
        data,
        { ...reservation, registrationStatus: "approved" },
        today || reservation.checkIn,
      );
      if (!eligibility.allowed) {
        return;
      }
      dispatch({
        type: "registration/review",
        id: `reg-${reservationId}`,
        status: "approved",
        reviewNote: null,
      });
      dispatch({
        type: "reservation/update",
        id: reservationId,
        patch: {
          registrationStatus: "approved",
          operationalStatus: "ready_for_arrival",
          accessReleasedAt: now(),
        },
        activity: activity(
          "arrival",
          "Access instructions released",
          "Registration approved and manual access details unlocked.",
          reservationId,
        ),
      });
    },
    [data, today],
  );

  const confirmArrival = useCallback((reservationId: string) => {
    const confirmedAt = now();
    dispatch({
      type: "reservation/update",
      id: reservationId,
      patch: {
        operationalStatus: "checked_in",
        arrivalConfirmedAt: confirmedAt,
        checkedInAt: confirmedAt,
      },
      activity: activity(
        "arrival",
        "Arrival confirmed",
        "Guest checked in and room access is active.",
        reservationId,
      ),
    });
    const record: CheckInRecord = {
      id: `cin-${reservationId}-${Date.now()}`,
      reservationId,
      confirmedAt,
      confirmedBy: "Front desk · You",
      method: "Mobile link",
      accessReleased: true,
      notes: "Arrival confirmed from the operations queue.",
    };
    dispatch({ type: "checkin/add", record });
  }, []);

  const completeCheckout = useCallback((reservationId: string) => {
    const completedAt = now();
    dispatch({
      type: "reservation/update",
      id: reservationId,
      patch: {
        operationalStatus: "checked_out",
        checkedOutAt: completedAt,
      },
      activity: activity(
        "checkout",
        "Check-out completed",
        "Departure confirmed and the room was returned to housekeeping.",
        reservationId,
      ),
    });
    const record: CheckOutRecord = {
      id: `cout-${reservationId}-${Date.now()}`,
      reservationId,
      completedAt,
      completedBy: "Front desk · You",
      inventoryConfirmed: true,
      notes: "Departure confirmed in the guest portal.",
    };
    dispatch({ type: "checkout/add", record });
  }, []);

  const cancelReservation = useCallback((reservationId: string) => {
    dispatch({
      type: "reservation/update",
      id: reservationId,
      patch: {
        operationalStatus: "cancelled",
        bookingStatus: "cancelled",
        accessReleasedAt: null,
      },
      activity: activity(
        "registration",
        "Reservation cancelled",
        "The booking was cancelled by staff.",
        reservationId,
      ),
    });
  }, []);

  const value = useMemo<MockDataContextValue>(
    () => ({
      data,
      ready,
      dispatch,
      submitGuestRegistration,
      markUnderReview,
      approveRegistration,
      confirmArrival,
      completeCheckout,
      cancelReservation,
      updateGuest: (guest) => dispatch({ type: "guest/upsert", guest }),
      upsertProperty: (property) =>
        dispatch({ type: "property/upsert", property }),
      upsertRoom: (room) => dispatch({ type: "room/upsert", room }),
      updatePayment: (id, patch) =>
        dispatch({ type: "payment/update", id, patch }),
      updateTask: (id, patch) => dispatch({ type: "task/update", id, patch }),
      updateSettings: (patch) => dispatch({ type: "settings/update", patch }),
      addActivity: (item) => dispatch({ type: "activity/add", activity: item }),
      resetDemoData: () => dispatch({ type: "reset", data: createSeedData() }),
    }),
    [
      data,
      ready,
      submitGuestRegistration,
      markUnderReview,
      approveRegistration,
      confirmArrival,
      completeCheckout,
      cancelReservation,
    ],
  );

  return (
    <MockDataContext.Provider value={value}>
      {children}
    </MockDataContext.Provider>
  );
}

export function useMockData(): MockDataContextValue {
  const context = useContext(MockDataContext);
  if (!context) {
    throw new Error("useMockData must be used inside MockDataProvider");
  }
  return context;
}
