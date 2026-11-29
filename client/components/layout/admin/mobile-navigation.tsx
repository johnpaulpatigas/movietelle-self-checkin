"use client";

import { X } from "lucide-react";
import { AdminSidebar } from "./admin-sidebar";

export function MobileNavigation({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button
        type="button"
        aria-label="Close navigation"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-ink/35 backdrop-blur-[2px]"
      />
      <div className="absolute inset-y-0 left-0 flex w-[272px] max-w-[85vw] border-r border-line shadow-raised">
        <AdminSidebar className="w-full" onNavigate={onClose} />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="absolute top-4 right-3 rounded-md p-1.5 text-muted hover:bg-canvas"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
