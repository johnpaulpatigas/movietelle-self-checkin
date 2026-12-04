export type RegistrationStatus =
  | "not_started"
  | "in_progress"
  | "submitted"
  | "under_review"
  | "approved";

export type OperationalStatus =
  | "not_started"
  | "in_progress"
  | "submitted"
  | "under_review"
  | "ready_for_arrival"
  | "checked_in"
  | "checked_out"
  | "expired"
  | "cancelled";

export type BookingStatus = "confirmed" | "pending" | "cancelled" | "completed";

export type BookingHoldStatus = "active" | "released" | "expired" | "converted";

export interface BookingHold {
  id: string;
  roomTypeId: string;
  propertyId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  createdAt: string;
  expiresAt: string;
  status: BookingHoldStatus;
}

export type PaymentStatus =
  | "paid"
  | "partial"
  | "pending"
  | "overdue"
  | "refunded";

export type RoomStatus =
  | "ready"
  | "occupied"
  | "cleaning"
  | "maintenance"
  | "blocked";

export type AccessType =
  | "lockbox"
  | "physical_key"
  | "door_code"
  | "instructions";

export interface AccessInstruction {
  id: string;
  type: AccessType;
  label: string;
  details: string;
}

export interface ReleaseConditions {
  requireRegistrationSubmitted: boolean;
  requireIdentityReviewed: boolean;
  requirePaymentCleared: boolean;
  hoursBeforeArrival: number;
}

export interface Property {
  id: string;
  slug: string;
  name: string;
  city: string;
  province: string;
  address: string;
  description: string;
  accent: string;
  photos: string[];
  amenities: string[];
  houseRules: string[];
  checkInTime: string;
  checkOutTime: string;
  managerName: string;
  managerPhone: string;
  accessInstructions: AccessInstruction[];
  releaseConditions: ReleaseConditions;
}

export interface RoomType {
  id: string;
  propertyId: string;
  name: string;
  description: string;
  capacity: number;
  bedConfiguration: string;
  sizeSqm: number;
  baseRate: number;
  amenities: string[];
  photos: string[];
}

export interface Room {
  id: string;
  propertyId: string;
  roomTypeId: string;
  name: string;
  type: string;
  floor: string;
  capacity: number;
  ratePerNight: number;
  sizeSqm: number;
  status: RoomStatus;
  amenities: string[];
  readinessNote: string;
  lastInspectedAt: string;
}

export interface Guest {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  idType: string | null;
  idNumber: string | null;
  idSubmittedAt: string | null;
  createdAt: string;
  tags: string[];
}

export interface Occupant {
  id: string;
  fullName: string;
  relationship: string;
}

export interface Registration {
  id: string;
  reservationId: string;
  token: string;
  primaryGuest: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    country: string;
    emergencyContact: string;
  };
  occupants: Occupant[];
  identification: {
    type: string;
    number: string;
    documentName: string;
    notes: string;
  };
  agreements: {
    houseRules: boolean;
    propertyPolicies: boolean;
    terms: boolean;
    privacy: boolean;
  };
  status: RegistrationStatus;
  submittedAt: string | null;
  updatedAt: string;
  reviewNote: string | null;
}

export interface Reservation {
  id: string;
  code: string;
  token: string;
  guestId: string;
  propertyId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  balance: number;
  registrationStatus: RegistrationStatus;
  operationalStatus: OperationalStatus;
  arrivalConfirmedAt: string | null;
  checkedInAt: string | null;
  checkedOutAt: string | null;
  accessReleasedAt: string | null;
  notes: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  reservationId: string;
  amount: number;
  method: "GCash" | "Maya" | "Bank transfer" | "Card" | "Cash";
  status: PaymentStatus;
  paidAt: string;
  reference: string;
  refundedAmount: number;
}

export interface CheckInRecord {
  id: string;
  reservationId: string;
  confirmedAt: string;
  confirmedBy: string;
  method: "In person" | "Mobile link" | "Staff assisted";
  accessReleased: boolean;
  notes: string;
}

export interface CheckOutRecord {
  id: string;
  reservationId: string;
  completedAt: string;
  completedBy: string;
  inventoryConfirmed: boolean;
  notes: string;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  type: "arrival" | "registration" | "payment" | "housekeeping" | "checkout";
  at: string;
  reservationId?: string;
}

export interface StaffTask {
  id: string;
  title: string;
  type: "housekeeping" | "maintenance" | "assistance";
  status: "pending" | "in_progress" | "done";
  assignee: string;
  roomId: string;
  dueAt: string;
}

export interface AppSettings {
  propertyName: string;
  supportEmail: string;
  supportPhone: string;
  requireIdUpload: boolean;
  autoReleaseAccess: boolean;
  registrationReminderHours: number;
  checkOutReminderHours: number;
  notifications: {
    newRegistration: boolean;
    arrival: boolean;
    payment: boolean;
    housekeeping: boolean;
  };
  depositPolicy: "percentage" | "fixed";
  depositValue: number;
  holdMinutes: number;
  taxRatePercent: number;
  cancellationPolicy: string;
}

export interface AppData {
  properties: Property[];
  roomTypes: RoomType[];
  rooms: Room[];
  guests: Guest[];
  registrations: Registration[];
  reservations: Reservation[];
  payments: Payment[];
  checkIns: CheckInRecord[];
  checkOuts: CheckOutRecord[];
  activities: Activity[];
  tasks: StaffTask[];
  bookingHolds: BookingHold[];
  settings: AppSettings;
}
