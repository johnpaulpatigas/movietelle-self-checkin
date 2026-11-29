"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export interface DropdownItem {
  label: string;
  onSelect: () => void;
  icon?: React.ReactNode;
  disabled?: boolean;
  tone?: "default" | "danger";
}

export function DropdownMenu({
  items,
  label,
  ariaLabel,
  icon,
  variant = "secondary",
  size = "sm",
  align = "right",
}: {
  items: DropdownItem[];
  label?: string;
  ariaLabel?: string;
  icon?: React.ReactNode;
  variant?: "secondary" | "ghost" | "outline";
  size?: "sm" | "md" | "icon";
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={containerRef}>
      <Button
        variant={variant}
        size={size}
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        {icon}
        {label}
        {icon && !label ? null : (
          <ChevronDown className="size-3.5 opacity-60" aria-hidden />
        )}
      </Button>
      {open ? (
        <div
          role="menu"
          className={cn(
            "absolute top-full z-40 mt-1.5 min-w-[180px] overflow-hidden rounded-control border border-line bg-surface p-1 shadow-[var(--m-shadow-raised)]",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                item.onSelect();
                setOpen(false);
              }}
              className={cn(
                "flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors",
                "hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40",
                item.tone === "danger" ? "text-danger" : "text-ink",
              )}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
