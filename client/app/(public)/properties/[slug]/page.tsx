import { Suspense } from "react";
import type { Metadata } from "next";
import { PublicPropertyDetail } from "@/components/public/property-detail";
import { PageSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Property details",
};

async function Content({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <PublicPropertyDetail slug={slug} />;
}

export default function PropertyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton contentClassName="h-[640px]" />}>
      <Content params={params} />
    </Suspense>
  );
}
