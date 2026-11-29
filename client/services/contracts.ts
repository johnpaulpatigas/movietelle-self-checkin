import type { AppData, Registration, Reservation } from "@/types/domain";

/**
 * Contract for the future Express + TypeScript API.
 * The prototype implements it with local mock data; no credentials or
 * authorization decisions are made in the browser.
 */
export interface MovietelleApi {
  verifyBooking(input: {
    reference: string;
    email: string;
    propertyId?: string;
  }): Promise<Reservation>;
  getBookingByToken(token: string): Promise<Reservation>;
  submitRegistration(input: {
    token: string;
    registration: Registration;
  }): Promise<Registration>;
  getSnapshot(): Promise<AppData>;
}

export interface BookingVerificationError {
  code: "not_found" | "expired" | "invalid";
  message: string;
}
