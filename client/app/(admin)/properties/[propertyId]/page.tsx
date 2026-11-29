import { Suspense } from "react";
import type { Metadata } from "next";
import { PropertyDetailView } from "@/components/properties/property-detail-view";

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
    <Suspense
      fallback={
        <div className="flex flex-col gap-5">
          <div className="h-16 animate-pulse rounded-card bg-surface" />
          <div className="h-96 animate-pulse rounded-card bg-surface" />
        </div>
      }
    >
      <Content params={params} />
    </Suspense>
  );
}
