import { Suspense } from "react";
import type { Metadata } from "next";
import { PropertyQrLanding } from "@/components/guest/property-qr-landing";
import { Skeleton } from "@/components/ui/skeleton";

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
        <div className="mx-auto h-96 max-w-4xl px-5 py-12">
          <Skeleton className="h-full rounded-card bg-surface" />
        </div>
      }
    >
      <QrContent params={params} />
    </Suspense>
  );
}
