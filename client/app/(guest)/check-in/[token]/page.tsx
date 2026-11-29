import { Suspense } from "react";
import type { Metadata } from "next";
import { RegistrationWizard } from "@/components/guest/registration-wizard";

export const metadata: Metadata = {
  title: "Guest registration",
};

async function WizardContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <RegistrationWizard token={token} />;
}

export default function GuestRegistrationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
          <div className="h-96 animate-pulse rounded-card bg-surface" />
        </div>
      }
    >
      <WizardContent params={params} />
    </Suspense>
  );
}
