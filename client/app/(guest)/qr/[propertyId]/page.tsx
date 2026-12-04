import { Suspense } from "react";
import type { Metadata } from "next";
import { PropertyQrLanding } from "@/components/guest/property-qr-landing";
import { Skeleton } from "@/components/ui/skeleton";
import { GuestContainer } from "@/components/layout/guest/guest-container";

export const metadata: Metadata = {
  title: "Property QR",
};

async function QrContent({
  params,
}: {
  params: Promise<{ propertyId: string }>;
}) {
  const { propertyId } = await params;
  return <PropertyQrLanding propertyId={propertyId} />;
}

export default function PropertyQrPage({
  params,
}: {
  params: Promise<{ propertyId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <GuestContainer width="compact" className="py-12">
          <Skeleton className="h-96 rounded-card bg-surface" />
        </GuestContainer>
      }
    >
      <QrContent params={params} />
    </Suspense>
  );
}
