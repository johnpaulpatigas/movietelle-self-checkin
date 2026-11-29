import type { Metadata } from "next";
import { CheckOutView } from "@/components/check-out/check-out-view";

export const metadata: Metadata = {
  title: "Check-out",
};

export default function CheckOutOperationsPage() {
  return <CheckOutView />;
}
