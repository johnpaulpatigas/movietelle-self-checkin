import type { Metadata } from "next";
import { CheckInPageView } from "@/components/check-in/check-in-page-view";

export const metadata: Metadata = {
  title: "Check-in",
};

export default function CheckInPage() {
  return <CheckInPageView />;
}
