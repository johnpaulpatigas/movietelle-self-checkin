"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  ChevronDown,
  LogOut,
  Menu,
  RotateCcw,
  Settings2,
  X,
} from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { HeaderSearch } from "@/components/layout/header-search";
import { adminNavSections } from "@/components/layout/nav-config";
import { useMockData } from "@/components/providers/mock-data-provider";
import { usePropertyFilter } from "@/components/providers/property-provider";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";

function SidebarNavContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-5 px-3 py-5" aria-label="Main navigation">
      {adminNavSections.map((section) => (
        <div key={section.label}>
          <p className="mb-1.5 px-2 text-[10px] font-semibold tracking-[0.13em] text-muted/70 uppercase">
            {section.label}
          </p>
          <div className="flex flex-col gap-0.5">
            {section.items.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-9 items-center gap-2.5 rounded-control px-2.5 text-[13px] font-medium transition-colors",
                    active
                      ? "bg-primary/8 text-primary"
                      : "text-muted hover:bg-canvas hover:text-ink",
                  )}
                >
                  <Icon className="size-4 shrink-0" aria-hidden />
                  <span className="flex-1">{item.label}</span>
                  {item.badge ? (
                    <span className="rounded-full bg-warning/15 px-1.5 py-0.5 text-[10px] font-semibold text-warning">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Suspense
      fallback={
        <nav
          className="flex flex-col gap-5 px-3 py-5"
          aria-label="Main navigation loading"
        >
          <div className="h-80 animate-pulse rounded-control bg-canvas" />
        </nav>
      }
    >
      <SidebarNavContent onNavigate={onNavigate} />
    </Suspense>
  );
}

function WorkspaceLabel() {
  const pathname = usePathname();
  const sectionLabel =
    adminNavSections
      .flatMap((section) => section.items)
      .find((item) => pathname.startsWith(item.href))?.label ?? "Workspace";
  return <p className="text-[11px] text-muted">Workspace / {sectionLabel}</p>;
}

function SidebarFooter() {
  const { data } = useMockData();
  const { selectedPropertyId, setSelectedPropertyId } = usePropertyFilter();
  const router = useRouter();
  const { toast } = useToast();
  const { resetDemoData } = useMockData();

  return (
    <div className="mt-auto border-t border-line p-3">
      <DropdownMenu
        label={
          selectedPropertyId === "all"
            ? "All properties"
            : (data.properties.find((item) => item.id === selectedPropertyId)
                ?.name ?? "All properties")
        }
        icon={<Building2 className="size-3.5 text-muted" aria-hidden />}
        variant="ghost"
        size="sm"
        align="left"
        items={[
          {
            label: "All properties",
            onSelect: () => setSelectedPropertyId("all"),
          },
          ...data.properties.map((property) => ({
            label: property.name,
            onSelect: () => setSelectedPropertyId(property.id),
          })),
        ]}
      />
      <div className="mt-2 flex items-center gap-2.5 rounded-control px-1 py-1.5">
        <Avatar name="Jordan Reyes" size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium text-ink">Jordan Reyes</p>
          <p className="truncate text-[11px] text-muted">Property admin</p>
        </div>
        <DropdownMenu
          variant="ghost"
          size="icon"
          icon={<ChevronDown className="size-3.5 text-muted" aria-hidden />}
          items={[
            {
              label: "Settings",
              icon: <Settings2 className="size-3.5" aria-hidden />,
              onSelect: () => router.push("/settings"),
            },
            {
              label: "Reset demo data",
              icon: <RotateCcw className="size-3.5" aria-hidden />,
              onSelect: () => {
                resetDemoData();
                toast.success("Demo data restored", {
                  description:
                    "All simulated changes were reset to the seed state.",
                });
              },
            },
            {
              label: "Guest portal",
              icon: <LogOut className="size-3.5" aria-hidden />,
              onSelect: () => router.push("/check-in"),
            },
          ]}
        />
      </div>
    </div>
  );
}

function SidebarInner({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-surface">
      <div className="flex h-16 shrink-0 items-center border-b border-line px-5">
        <Brand href="/dashboard" />
      </div>
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <SidebarNav onNavigate={onNavigate} />
      </div>
      <SidebarFooter />
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] border-r border-line lg:flex lg:flex-col">
        <SidebarInner />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 cursor-default bg-ink/35 backdrop-blur-[2px]"
          />
          <div className="absolute inset-y-0 left-0 flex w-[272px] max-w-[85vw] border-r border-line shadow-[var(--m-shadow-raised)]">
            <SidebarInner onNavigate={() => setMobileOpen(false)} />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="absolute top-4 right-3 rounded-md p-1.5 text-muted hover:bg-canvas"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      ) : null}

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-surface/92 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            className="rounded-control p-2 text-muted transition-colors hover:bg-canvas hover:text-ink lg:hidden"
          >
            <Menu className="size-5" aria-hidden />
          </button>
          <div className="min-w-0">
            <Suspense
              fallback={<p className="text-[11px] text-muted">Workspace / …</p>}
            >
              <WorkspaceLabel />
            </Suspense>
            <p className="truncate text-sm font-medium text-ink">Movietelle</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <HeaderSearch />
            <DropdownMenu
              variant="ghost"
              size="icon"
              icon={<Bell className="size-4 text-muted" aria-hidden />}
              items={[
                {
                  label: "Registration submitted · Amara Santos",
                  onSelect: () => router.push("/admin/check-in"),
                },
                {
                  label: "Room ready · 2B Deluxe Studio",
                  onSelect: () => router.push("/rooms"),
                },
                {
                  label: "View all activity",
                  onSelect: () => router.push("/dashboard"),
                },
              ]}
            />
            <Button
              size="sm"
              variant="primary"
              onClick={() => router.push("/check-in")}
              className="hidden sm:inline-flex"
            >
              Open check-in queue
            </Button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
