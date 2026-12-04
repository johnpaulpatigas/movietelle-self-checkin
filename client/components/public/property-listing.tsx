"use client";

import { useMemo, useState } from "react";
import { Building2, MapPin, Search } from "lucide-react";
import { PropertyCard } from "@/components/public/property-card";
import { useMockData } from "@/components/providers/mock-data-provider";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchInput, Select } from "@/components/ui/input";
import { PageSkeleton } from "@/components/ui/skeleton";

export function PropertyListingView() {
  const { data, ready } = useMockData();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("all");
  const [sort, setSort] = useState("recommended");

  const cities = useMemo(
    () =>
      Array.from(
        new Set(data.properties.map((property) => property.city)),
      ).toSorted((a, b) => a.localeCompare(b)),
    [data.properties],
  );

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    const filtered = data.properties.filter((property) => {
      if (city !== "all" && property.city !== city) {
        return false;
      }
      if (!term) {
        return true;
      }
      return [
        property.name,
        property.city,
        property.province,
        property.address,
        property.description,
        ...property.amenities,
      ].some((value) => value.toLowerCase().includes(term));
    });
    const withRates = filtered.map((property) => {
      const types = data.roomTypes.filter(
        (type) => type.propertyId === property.id,
      );
      return {
        property,
        startingRate: types.length
          ? Math.min(...types.map((type) => type.baseRate))
          : 0,
        roomTypeCount: types.length,
      };
    });
    if (sort === "price-low") {
      return withRates.toSorted(
        (first, second) => first.startingRate - second.startingRate,
      );
    }
    if (sort === "price-high") {
      return withRates.toSorted(
        (first, second) => second.startingRate - first.startingRate,
      );
    }
    if (sort === "name") {
      return withRates.toSorted((first, second) =>
        first.property.name.localeCompare(second.property.name),
      );
    }
    return withRates;
  }, [city, data.properties, data.roomTypes, query, sort]);

  if (!ready) {
    return <PageSkeleton />;
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8">
      <div className="max-w-2xl">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-primary uppercase">
          The collection
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-ink sm:text-4xl">
          Find your kind of stay
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted">
          Every property is looked after by our own team. Compare locations,
          room types, and nightly rates before choosing your dates.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-3 rounded-card border border-line bg-surface p-4 shadow-subtle sm:flex-row sm:items-center">
        <SearchInput
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by property, city, or amenity…"
          aria-label="Search properties"
          className="w-full sm:max-w-sm"
        />
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          <Select
            value={city}
            onChange={(event) => setCity(event.target.value)}
            aria-label="Filter by city"
            className="w-40"
          >
            <option value="all">All locations</option>
            {cities.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
          <Select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            aria-label="Sort properties"
            className="w-44"
          >
            <option value="recommended">Recommended</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="name">Name A–Z</option>
          </Select>
        </div>
      </div>

      {rows.length ? (
        <>
          <p className="mt-5 flex items-center gap-1.5 text-xs text-muted">
            <Building2 className="size-3.5" aria-hidden />
            {rows.length} {rows.length === 1 ? "property" : "properties"}
          </p>
          <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {rows.map(({ property, startingRate, roomTypeCount }) => (
              <PropertyCard
                key={property.id}
                property={property}
                startingRate={startingRate}
                roomTypeCount={roomTypeCount}
              />
            ))}
          </div>
        </>
      ) : (
        <div className="mt-6 rounded-card border border-line bg-surface">
          <EmptyState
            icon={<Search className="size-4" aria-hidden />}
            title="No properties match your search"
            description="Try another city, amenity, or property name."
          />
        </div>
      )}

      <p className="mt-8 flex items-center gap-1.5 text-[11px] text-muted">
        <MapPin className="size-3.5" aria-hidden />
        All properties are fictional examples used by this frontend prototype.
      </p>
    </div>
  );
}
