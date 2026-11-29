"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MockDataProvider } from "@/components/providers/mock-data-provider";
import { ToastProvider } from "@/components/ui/toast";
import { TodayProvider } from "@/hooks/use-today";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: false, staleTime: 30_000 },
          mutations: { retry: false },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <TodayProvider>
          <MockDataProvider>{children}</MockDataProvider>
        </TodayProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
