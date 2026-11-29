import {
  BedDouble,
  Building2,
  CalendarDays,
  CreditCard,
  DoorOpen,
  LayoutDashboard,
  LogOut,
  Settings2,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

export const adminNavSections: NavSection[] = [
  {
    label: "Workspace",
    items: [{ href: "/dashboard", label: "Overview", icon: LayoutDashboard }],
  },
  {
    label: "Operations",
    items: [
      { href: "/reservations", label: "Reservations", icon: CalendarDays },
      {
        href: "/admin/check-in",
        label: "Check-in",
        icon: DoorOpen,
        badge: "9",
      },
      { href: "/admin/check-out", label: "Check-out", icon: LogOut },
      { href: "/calendar", label: "Calendar", icon: CalendarDays },
    ],
  },
  {
    label: "Portfolio",
    items: [
      { href: "/properties", label: "Properties", icon: Building2 },
      { href: "/rooms", label: "Rooms", icon: BedDouble },
      { href: "/guests", label: "Guests", icon: Users },
      { href: "/payments", label: "Payments", icon: CreditCard },
    ],
  },
  {
    label: "System",
    items: [{ href: "/settings", label: "Settings", icon: Settings2 }],
  },
];
