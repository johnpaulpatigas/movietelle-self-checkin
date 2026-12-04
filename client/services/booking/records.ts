import type { AppData } from "@/types/domain";

function randomHex(length: number): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().replaceAll("-", "").slice(0, length);
  }
  let value = "";
  while (value.length < length) {
    value += Math.random().toString(16).slice(2);
  }
  return value.slice(0, length);
}

export function bookingReference(data: AppData): string {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const code = `MTL-${Math.floor(10000 + Math.random() * 90000)}`;
    if (!data.reservations.some((item) => item.code === code)) {
      return code;
    }
  }
  return `MTL-${Date.now().toString().slice(-5)}`;
}

export function guestPortalToken(data: AppData): string {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const token = `mv-${randomHex(12)}`;
    if (!data.reservations.some((item) => item.token === token)) {
      return token;
    }
  }
  return `mv-${randomHex(20)}`;
}

export function confirmationToken(data: AppData): string {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const token = `cf-${randomHex(24)}`;
    if (
      !data.reservations.some(
        (reservation) => reservation.confirmationToken === token,
      )
    ) {
      return token;
    }
  }
  return `cf-${randomHex(32)}`;
}

export function bookingId(prefix: string): string {
  return `${prefix}-${randomHex(10)}`;
}
