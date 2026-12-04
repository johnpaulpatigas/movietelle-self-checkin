import { Suspense } from "react";
import type { Metadata } from "next";
import { SearchResultsView } from "@/components/public/search-results";
import { PageSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Check availability",
  description: "Compare available room types for your stay.",
};

export default function SearchPage() {
  return (
    <Suspense fallback={<PageSkeleton contentClassName="h-[620px]" />}>
      <SearchResultsView />
    </Suspense>
  );
}
