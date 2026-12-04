import { nightsBetween } from "@/lib/dates";
import type { AppSettings } from "@/types/domain";

export type PaymentOption = "full" | "deposit";

export interface StayPricing {
  nights: number;
  nightlyRate: number;
  subtotal: number;
  taxRatePercent: number;
  taxAmount: number;
  total: number;
  paymentOption: PaymentOption;
  depositPolicy: AppSettings["depositPolicy"];
  depositValue: number;
  depositAmount: number;
  dueNow: number;
  remainingBalance: number;
}

export function configuredDepositAmount(
  total: number,
  settings: AppSettings,
): number {
  const raw =
    settings.depositPolicy === "fixed"
      ? settings.depositValue
      : total * (settings.depositValue / 100);
  return Math.min(total, Math.max(0, Math.round(raw)));
}

export function calculateStayPricing({
  nightlyRate,
  checkIn,
  checkOut,
  settings,
  paymentOption,
}: {
  nightlyRate: number;
  checkIn: string;
  checkOut: string;
  settings: AppSettings;
  paymentOption: PaymentOption;
}): StayPricing {
  const nights = nightsBetween(checkIn, checkOut);
  const subtotal = nightlyRate * nights;
  const taxAmount = Math.round(subtotal * (settings.taxRatePercent / 100));
  const total = subtotal + taxAmount;
  const depositAmount = configuredDepositAmount(total, settings);
  const dueNow = paymentOption === "deposit" ? depositAmount : total;
  return {
    nights,
    nightlyRate,
    subtotal,
    taxRatePercent: settings.taxRatePercent,
    taxAmount,
    total,
    paymentOption,
    depositPolicy: settings.depositPolicy,
    depositValue: settings.depositValue,
    depositAmount,
    dueNow,
    remainingBalance: Math.max(0, total - dueNow),
  };
}

export function depositIsAvailable(
  total: number,
  settings: AppSettings,
): boolean {
  const amount = configuredDepositAmount(total, settings);
  return amount > 0 && amount < total;
}
