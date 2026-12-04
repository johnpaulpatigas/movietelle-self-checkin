import type { PaymentMethod, PaymentState } from "@/types/domain";

export type SimulatedPaymentOutcome = "success" | "failure" | "cancelled";

export interface PaymentRequest {
  attemptId: string;
  amount: number;
  currency: "PHP";
  method: PaymentMethod;
  description: string;
  outcome: SimulatedPaymentOutcome;
}

export interface PaymentResult {
  state: Extract<PaymentState, "SUCCEEDED" | "FAILED" | "CANCELLED">;
  reference: string;
  processedAt: string;
}

/**
 * Payment provider boundary. A real integration would implement this interface
 * with a hosted checkout or payment-intent API; the booking UI never handles
 * card numbers or other sensitive payment credentials.
 */
export interface BookingPaymentProvider {
  process(request: PaymentRequest): Promise<PaymentResult>;
}

function reference(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
}

const SIMULATED_LATENCY_MS = 850;

export const simulatedPaymentProvider: BookingPaymentProvider = {
  async process(request) {
    await new Promise((resolve) => setTimeout(resolve, SIMULATED_LATENCY_MS));
    if (request.outcome === "failure") {
      return {
        state: "FAILED",
        reference: reference("SIM-FAIL"),
        processedAt: new Date().toISOString(),
      };
    }
    if (request.outcome === "cancelled") {
      return {
        state: "CANCELLED",
        reference: reference("SIM-CANCEL"),
        processedAt: new Date().toISOString(),
      };
    }
    return {
      state: "SUCCEEDED",
      reference: reference("SIM-PAY"),
      processedAt: new Date().toISOString(),
    };
  },
};
