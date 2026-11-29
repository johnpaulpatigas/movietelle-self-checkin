import { Suspense } from "react";
import type { Metadata } from "next";
import { CheckOutFlow } from "@/components/guest/check-out-flow";

export const metadata: Metadata = {
  title: "Guest check-out",
};

async function FlowContent({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <CheckOutFlow token={token} />;
}

export default function GuestCheckOutPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
          <div className="h-96 animate-pulse rounded-card bg-surface" />
        </div>
      }
    >
      <FlowContent params={params} />
    </Suspense>
  );
}
