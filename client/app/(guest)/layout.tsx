import { GuestShell } from "@/components/layout/guest/guest-shell";

export default function GuestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <GuestShell>{children}</GuestShell>;
}
