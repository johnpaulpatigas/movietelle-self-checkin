import type { Metadata } from "next";
import { PropertyListingView } from "@/components/public/property-listing";

export const metadata: Metadata = {
  title: "Properties",
  description: "Browse the Movietelle collection of managed stays.",
};

export default function PublicPropertiesPage() {
  return <PropertyListingView />;
}
