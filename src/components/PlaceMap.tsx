import { useCallback, useMemo, useRef, useState, type RefObject } from "react";
import { useRouter } from "next/router";
import type { MapRef } from "react-map-gl/maplibre";

import FilterPanel from "./FilterPanel";
import ListControls, { type Sort } from "./ListControls";
import Map from "./Map";
import PlaceCard from "./PlaceCard";
import PlaceList from "./PlaceList";
import {
  filterPlaces,
  parseFilters,
  withFilters,
  type Filters,
} from "~/utils/filters";
import { sortByDistance, type Point } from "~/utils/geo";
import type { Account, Place } from "~/utils/places";
import { useLocation } from "~/utils/use-location";

const NO_FILTERS: Filters = { search: "", minStars: 0, accounts: [] };

const centerOn = (map: RefObject<MapRef | null>, { lat, lng }: Point) =>
  map.current?.easeTo({ center: [lng, lat] });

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

  const mapRef = useRef<MapRef>(null);
  const { location, status: locationStatus, locate } = useLocation();
  const [sort, setSort] = useState<Sort>("newest");
  const listedPlaces = useMemo(
    () =>
      sort === "nearest" && location
        ? sortByDistance(visiblePlaces, location)
        : visiblePlaces,
    [visiblePlaces, sort, location],
  );

  const selections = useRef(0);
  const selectPlace = useCallback((place: Place) => {
    selections.current++;
    setSelectedId(place.id);
    centerOn(mapRef, place);
  }, []);
  const showLocation = () => {
    const before = selections.current;
    locate((found) => {
      // A place picked while waiting for the answer stays in view.
      if (selections.current === before) centerOn(mapRef, found);
    });
  };

  return (
    <div className="relative flex h-full">
      <aside className="absolute inset-x-3 top-3 z-10 flex flex-col rounded-lg bg-card shadow-lg md:static md:w-80 md:shrink-0 md:rounded-none">
        <FilterPanel
          accounts={accounts}
          filters={filters}
          shown={visiblePlaces.length}
          total={places.length}
          onChange={changeFilters}
          onClear={clearFilters}
        />
        <ListControls
          status={locationStatus}
          hasLocation={location !== null}
          sort={sort}
          onLocate={showLocation}
          onSort={setSort}
        />
        <div className="hidden min-h-0 flex-1 overflow-y-auto border-t md:block">
          <PlaceList
            places={listedPlaces}
            selectedId={selectedId}
            location={location}
            onSelect={selectPlace}
          />
        </div>
      </aside>
      <div className="relative min-w-0 flex-1">
        <Map
          mapRef={mapRef}
          places={visiblePlaces}
          selectedId={selectedId}
          location={location}
          onSelect={selectPlace}
          onDeselect={closeCard}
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
    </div>
  );
};

export default PlaceMap;
