import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/router";

import FilterPanel from "./FilterPanel";
import Map from "./Map";
import PlaceCard from "./PlaceCard";
import {
  filterPlaces,
  parseFilters,
  withFilters,
  type Filters,
} from "~/utils/filters";
import type { Account, Place } from "~/utils/places";

const NO_FILTERS: Filters = { search: "", minStars: 0, accounts: [] };

const PlaceMap = ({
  places,
  accounts,
  onImageError,
}: {
  places: Place[];
  accounts: Account[];
  onImageError: () => void;
}) => {
  const router = useRouter();
  // The URL holds the filters, so a reload or a shared link keeps them.
  const filters = useMemo(
    () =>
      parseFilters(
        router.query,
        accounts.map((account) => account.name),
      ),
    [router.query, accounts],
  );
  const changeFilters = (changes: Partial<Filters>) =>
    void router.replace(
      { query: withFilters(router.query, { ...filters, ...changes }) },
      undefined,
      { shallow: true, scroll: false },
    );
  const clearFilters = () => changeFilters(NO_FILTERS);

  const visiblePlaces = useMemo(
    () => filterPlaces(places, filters),
    [places, filters],
  );
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selectedPlace = visiblePlaces.find((place) => place.id === selectedId);
  // Forget a place that was filtered out, or its card would reopen with the filter off.
  if (selectedId !== null && !selectedPlace) setSelectedId(null);
  const closeCard = useCallback(() => setSelectedId(null), []);

  return (
    <div className="relative h-full">
      <FilterPanel
        accounts={accounts}
        filters={filters}
        shown={visiblePlaces.length}
        total={places.length}
        onChange={changeFilters}
        onClear={clearFilters}
      />
      <Map
        places={visiblePlaces}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
      {places.length > 0 && visiblePlaces.length === 0 && (
        <div className="absolute left-1/2 top-1/2 w-64 -translate-x-1/2 rounded-lg bg-card p-4 text-center shadow-lg">
          <p className="font-semibold">No places match</p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Show all places
          </button>
        </div>
      )}
      {selectedPlace && (
        <PlaceCard
          key={selectedPlace.id}
          place={selectedPlace}
          avatar={
            accounts.find((account) => account.name === selectedPlace.author)
              ?.profileImage
          }
          onClose={closeCard}
          onImageError={onImageError}
        />
      )}
    </div>
  );
};

export default PlaceMap;
