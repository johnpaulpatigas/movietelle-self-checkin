import { Suspense } from "react";
import type { Metadata } from "next";
import { PropertyDetailView } from "@/components/properties/property-detail-view";
import { PageSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Property details",
};

async function Content({
  params,
}: {
  params: Promise<{ propertyId: string }>;
}) {
  const { propertyId } = await params;
  return <PropertyDetailView propertyId={propertyId} />;
}

export default function PropertyPage({
  params,
}: {
  params: Promise<{ propertyId: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}
